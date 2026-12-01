import { HarvestAdditionalParams, HarvestDownloadOptions } from '../harvest';
import { z } from '../lib/zod';

/**
 * Validation for a Data Host from source
 */
export const DataHost = z.object({
  _appliedChanges: z
    .array(z.string())
    .describe('IDs of changes applied when serving object'),

  _availableReleaseIds: z
    .array(HarvestDownloadOptions.shape.release)
    .describe('IDs of COUNTER releases available'),

  createdAt: z.coerce.date().describe('Creation date'),

  id: z.string().describe('ID of the host'),

  name: z.string().describe('Name of the host'),

  params: HarvestAdditionalParams.describe(
    'Additional params to use when requesting host'
  ),

  sourceURL: z
    .url()
    .nullable()
    .describe('URL to redirect user to host in source, `null` if local'),

  updatedAt: z.coerce.date().nullable().describe('Last update date'),
});

/**
 * Type for a registered Data Host
 */
export type DataHost = z.infer<typeof DataHost>;
