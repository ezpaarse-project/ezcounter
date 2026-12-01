import {
  HarvestAdditionalParams,
  HarvestDownloadOptions,
  HarvestReportOptions,
  HarvestReportPeriodDate,
} from '../harvest';
import { z } from '../lib/zod';

/**
 * Validation for a report supported by Data Host
 */
export const DataHostReport = z.object({
  _appliedChanges: z
    .array(z.string())
    .describe('IDs of changes applied when serving object'),

  createdAt: z.coerce.date().describe('Creation date'),

  dataHostId: z.string().describe('ID of the Data Host'),

  firstMonthAvailable: HarvestReportPeriodDate.nullable().describe(
    'First month available in report - empty if no date - null to not override'
  ),

  lastMonthAvailable: HarvestReportPeriodDate.nullable().describe(
    'Last month available in report - empty if no date - null to not override'
  ),

  params: HarvestAdditionalParams.describe(
    'Additional params to use when requesting data host using report'
  ),

  releaseId: HarvestDownloadOptions.shape.release,

  reportId: HarvestReportOptions.shape.id,

  supported: z
    .boolean()
    .nullable()
    .describe('Is report supported by data - null to not override'),

  updatedAt: z.coerce.date().nullable().describe('Last update date'),
});

/**
 * Type for a report supported by Data Host
 */
export type DataHostReport = z.infer<typeof DataHostReport>;
