import type { Prisma } from '@ezcounter/database';
import { z } from '@ezcounter/dto';
import {
  HarvestAdditionalParams,
  HarvestCatchAllParams,
  HarvestDownloadOptions,
} from '@ezcounter/dto/harvest';

import { DiffEntry, prepareDiffFor } from '~/models/diff/dto';

const diff = prepareDiffFor<DataHost>();

/**
 * Prisma Query to get Data Host before case
 */
export const queryDataHostRaw = {
  include: {
    availableReleases: {
      include: {
        changes: {
          orderBy: { createdAt: 'asc' },
        },
      },
    },
    changes: {
      orderBy: { createdAt: 'asc' },
    },
  },
} as const satisfies Prisma.DataHostDefaultArgs;

/**
 * Type for a Data Host before cast
 */
export type DataHostRaw = Prisma.DataHostGetPayload<typeof queryDataHostRaw>;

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

/**
 * Validation for a change on a Data Host
 */
export const DataHostChange = z.object({
  createdAt: z.coerce.date().describe('Creation date'),

  dataHostId: DataHost.shape.id,

  diff: z.array(DiffEntry).min(1).describe('Modifications to apply to host'),

  id: z.string().describe('ID of the change'),
});

/**
 * Type for a change on a Data Host
 */
export type DataHostChange = z.infer<typeof DataHostChange>;

/**
 * Validation for a modification part of a Data Host
 *
 * Used to check if should apply change
 */
export const DataHostDiffEntry = z.union([
  z.discriminatedUnion('key', [diff.describe('name', DataHost.shape['name'])]),
  diff.describeNested('params', HarvestCatchAllParams),
]);
