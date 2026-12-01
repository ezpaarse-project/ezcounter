import {
  HarvestAdditionalParams,
  HarvestDataHostOptions,
  HarvestDownloadOptions,
  HarvestReportPeriodDate,
} from '../harvest';
import { z } from '../lib/zod';

/**
 * Validation for a release supported by Data Host
 */
export const DataHostRelease = z.object({
  _appliedChanges: z
    .array(z.string())
    .describe('IDs of changes applied when serving object'),

  availableSince: HarvestReportPeriodDate.nullable().describe(
    'Minimum period where this release can be used'
  ),

  baseURL: HarvestDataHostOptions.shape.baseURL,

  compliant: z
    .boolean()
    .describe('Whether the release is actually fully COUNTER compliant'),

  createdAt: z.coerce.date().describe('Creation date'),

  dataHostId: z.string().describe('ID of the Data Host'),

  params: HarvestAdditionalParams.describe(
    'Additional params to use when requesting data host using release'
  ),

  paramsSeparator: HarvestDataHostOptions.shape.paramsSeparator.unwrap(),

  periodFormat: HarvestDataHostOptions.shape.periodFormat.unwrap(),

  releaseId: HarvestDownloadOptions.shape.release,

  requiredAuth: z
    .object({
      api_key: z.boolean().optional(),
      customer_id: z.boolean().optional(),
      requestor_id: z.boolean().optional(),
    })
    .describe('Auth parameters required to harvest properly'),

  supported: z.boolean().describe('Is the release supported'),

  updatedAt: z.coerce.date().nullable().describe('Last update date'),
});

/**
 * Type for a release supported by Data Host
 */
export type DataHostRelease = z.infer<typeof DataHostRelease>;
