import type { Prisma } from '@ezcounter/database';
import { HarvestCatchAllParams } from '@ezcounter/dto/harvest';
import { z } from '@ezcounter/dto/lib/zod';
import { DataHostRelease } from '@ezcounter/dto/models/datahost-release';

import { prepareDiffFor } from '~/models/diff';
import { DiffEntry } from '~/models/diff/dto';

const diff = prepareDiffFor<DataHostRelease>();

export { DataHostRelease } from '@ezcounter/dto/models/datahost-release';

/**
 * Prisma Query to get release before case
 */
export const queryDataHostReleaseRaw = {
  include: {
    changes: {
      orderBy: { createdAt: 'asc' },
    },
  },
} as const satisfies Prisma.DataHostReleaseDefaultArgs;

/**
 * Type for a release before cast
 */
export type DataHostReleaseRaw = Prisma.DataHostReleaseGetPayload<
  typeof queryDataHostReleaseRaw
>;

/**
 * Validation for filtering releases
 */
export const DataHostReleaseFilters = z
  .object({
    compliant: z.coerce.boolean().describe('Filter releases compliant'),

    'createdAt[gte]': z.coerce.date().describe('Filter releases queued after'),
    'createdAt[lte]': z.coerce.date().describe('Filter releases queued before'),

    // oxlint-disable-next-line id-length
    q: z.string().describe('Filter releases with query'),

    supported: z.coerce.boolean().describe('Filter releases supported'),

    'updatedAt[gte]': z.coerce.date().describe('Filter releases updated after'),
    'updatedAt[lte]': z.coerce
      .date()
      .describe('Filter releases updated before'),
  })
  .partial();

/**
 * Type for filtering releases
 */
export type DataHostReleaseFilters = z.infer<typeof DataHostReleaseFilters>;

/**
 * Validation for a change on a release
 */
export const DataHostReleaseChange = z.object({
  createdAt: z.coerce.date().describe('Creation date'),

  dataHostId: DataHostRelease.shape.dataHostId,

  diff: z.array(DiffEntry).min(1).describe('Modifications to apply to release'),

  id: z.string().describe('ID of the change'),

  releaseId: DataHostRelease.shape.releaseId,
});

/**
 * Type for a change on a release
 */
export type DataHostReleaseChange = z.infer<typeof DataHostReleaseChange>;

/**
 * Validation for a modification part of a Data Host
 */
export const DataHostReleaseDiffEntry = z.union([
  z.discriminatedUnion('key', [
    diff.describe('availableSince', DataHostRelease.shape['availableSince']),
    diff.describe('baseURL', DataHostRelease.shape['baseURL']),
    diff.describe('compliant', DataHostRelease.shape['compliant']),
    diff.describe('paramsSeparator', DataHostRelease.shape['paramsSeparator']),
    diff.describe('periodFormat', DataHostRelease.shape['periodFormat']),
    diff.describe('supported', DataHostRelease.shape['supported']),
  ]),
  diff.describeNested('params', HarvestCatchAllParams),
]);
