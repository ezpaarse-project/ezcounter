import { chainUnchecked as chain } from 'stream-chain';

import type { HarvestDownloadOptions } from '@ezcounter/dto/harvest';
import { z } from '@ezcounter/dto';

import { createReadStream } from '~/lib/fs';
import { jsonFilter, jsonParser, jsonStreamValues } from '~/lib/stream/json';
import { attachAbortSignal } from '~/lib/stream/utils';

import type { COUNTERReportException } from '~/models/report/dto/read';
import { getCounterValidation } from '~/models/report/methods/validate/schemas';

/**
 * Validation for an object that contains exceptions
 */
const MinimalExceptionParent = z.looseObject({
  Exception: z.unknown().optional(),
  Exceptions: z.array(z.unknown()).optional(),
});

/**
 * Get JSON Path to use to get exceptions based on COUNTER release
 *
 * @param release - The COUNTER release
 *
 * @returns The report header
 */
function getReportExceptionsJsonPath(release: '5' | '5.1'): RegExp {
  // Getting JSON schema of exceptions
  const { exception: validate } = getCounterValidation(release, '');
  const { properties } = validate.schema as {
    properties: Record<string, unknown>;
  };
  // List of known keys
  const keys = Object.keys(properties).join('|');
  // Supports root exception, root array of exceptions, exceptions in header
  return new RegExp(
    `^(Report_Header.Exceptions?\\.)?(\\d+\\.)?(${keys})$`,
    'v'
  );
}

/**
 * Resolve report exceptions
 *
 * @param data - The COUNTER report, filtered by exceptions
 *
 * @returns The found exceptions
 */
function resolveExceptions(data: unknown): unknown[] {
  if (typeof data !== 'object' || !data) {
    throw new TypeError('Report is not an object');
  }

  if (Array.isArray(data)) {
    return data;
  }

  // If it have a header
  if ('Report_Header' in data) {
    const min = MinimalExceptionParent.parse(data.Report_Header);

    return min.Exception ? [min.Exception] : (min.Exceptions ?? []);
  }

  return [data];
}

/**
 * Extract Exceptions from file
 *
 * @param reportPath - The path to report
 * @param options - Options to harvest
 * @param signal - Abort signal
 *
 * @returns The exceptions
 */
export async function extractReportExceptions(
  reportPath: string,
  options: HarvestDownloadOptions,
  signal?: AbortSignal
): Promise<COUNTERReportException[]> {
  const filter = getReportExceptionsJsonPath(options.release);
  const stream = attachAbortSignal(
    chain([
      createReadStream(reportPath),
      jsonParser(),
      jsonFilter({ filter }),
      jsonStreamValues(),
    ]),
    signal
  );

  const exceptions: COUNTERReportException[] = [];
  // Getting JSON schema of exceptions
  const { exception: validate } = getCounterValidation(options.release, '');

  for await (const { value: data } of stream) {
    const resolved = resolveExceptions(data);

    for (const ex of resolved) {
      if (!validate(ex)) {
        throw new Error('Exception is invalid', {
          cause: { validation: validate.errors },
        });
      }

      exceptions.push(ex);
    }
  }

  return exceptions;
}
