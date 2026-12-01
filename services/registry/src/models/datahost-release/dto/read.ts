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
    diff.describe(
      'requiredAuth.api_key',
      DataHostRelease.shape['requiredAuth'].shape['api_key']
    ),
    diff.describe(
      'requiredAuth.customer_id',
      DataHostRelease.shape['requiredAuth'].shape['customer_id']
    ),
    diff.describe(
      'requiredAuth.requestor_id',
      DataHostRelease.shape['requiredAuth'].shape['requestor_id']
    ),
  ]),
  diff.describeNested('params', HarvestCatchAllParams),
]);
