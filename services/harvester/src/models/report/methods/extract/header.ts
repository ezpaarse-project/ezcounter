import { chainUnchecked as chain } from 'stream-chain';

import type { HarvestDownloadOptions } from '@ezcounter/dto/harvest';
import { z } from '@ezcounter/dto';

import { createReadStream } from '~/lib/fs';
import { jsonParser, jsonPick, jsonStreamValues } from '~/lib/stream/json';
import { attachAbortSignal } from '~/lib/stream/utils';

import type { COUNTERReportHeader } from '~/models/report/dto/read';
import { getCounterValidation } from '~/models/report/methods/validate/schemas';

/**
 * Validation for an object that look like a Report_Header
 */
const MinimalHeader = z.looseObject({
  Release: z.string(),
  Report_ID: z.string(),
});

/**
 * Extract Report_Header from file
 *
 * @param reportPath - The path to report
 * @param options - Options to harvest
 * @param signal - Abort signal
 *
 * @returns The report header
 */
export async function extractReportHeader(
  reportPath: string,
  options: HarvestDownloadOptions,
  signal?: AbortSignal
): Promise<COUNTERReportHeader> {
  const stream = attachAbortSignal(
    chain([
      createReadStream(reportPath),
      jsonParser(),
      jsonPick({ filter: 'Report_Header', once: true }),
      jsonStreamValues(),
    ]),
    signal
  );

  for await (const { value: data } of stream) {
    // Basic checks
    const min = MinimalHeader.parse(data);
    if (min.Release !== options.release) {
      throw new Error(
        `Expected Release ${options.release}, got ${min.Release}`
      );
    }
    if (min.Report_ID.toUpperCase() !== options.report.id.toUpperCase()) {
      throw new Error(
        `Expected Report_ID ${options.report.id.toUpperCase()}, got ${min.Report_ID}`
      );
    }

    // Validate header
    // If no validation exists for this Report_ID, consider it as valid
    const { header: validate } = getCounterValidation(
      min.Release,
      min.Report_ID
    );
    if (!validate) {
      return data as COUNTERReportHeader;
    }

    if (!validate(data)) {
      throw new Error('Report_Header is invalid', {
        cause: { validation: validate.errors },
      });
    }

    return data;
  }

  throw new Error('Report_Header was not in downloaded report');
}

/**
 * Extract id of the COUNTER registry from Header
 *
 * @param header - The report header
 *
 * @returns The id or `null` if not found
 */
export function extractRegistryId(header: COUNTERReportHeader): string | null {
  if (!('Registry_Record' in header) || !header.Registry_Record) {
    return null;
  }

  const url = new URL(header.Registry_Record);
  const matches =
    /^\/(?<type>platform|usage-data-host)\/(?<id>[a-z0-9\-]+)\/?/iv.exec(
      url.pathname
    );

  return matches?.groups?.id ?? null;
}
