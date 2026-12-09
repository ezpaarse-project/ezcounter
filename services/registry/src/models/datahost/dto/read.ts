import type { Prisma } from '@ezcounter/database';
import { HarvestCatchAllParams } from '@ezcounter/dto/harvest';
import { z } from '@ezcounter/dto/lib/zod';
import { DataHost } from '@ezcounter/dto/models/datahost';

import { prepareDiffFor } from '~/models/diff';
import { DiffEntry } from '~/models/diff/dto';

const diff = prepareDiffFor<DataHost>();

export { DataHost } from '@ezcounter/dto/models/datahost';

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
 * Validation for filtering data hosts
 */
export const DataHostFilters = z
  .object({
    'createdAt[gte]': z.coerce.date().describe('Filter hosts queued after'),
    'createdAt[lte]': z.coerce.date().describe('Filter hosts queued before'),

    enabled: z.coerce.boolean().describe('Filter hosts enabled'),

    // oxlint-disable-next-line id-length
    q: z.string().describe('Filter hosts with query'),

    remote: z.coerce.boolean().describe('Filter hosts present in remote'),

    'updatedAt[gte]': z.coerce.date().describe('Filter hosts updated after'),
    'updatedAt[lte]': z.coerce.date().describe('Filter hosts updated before'),
  })
  .partial();

/**
 * Type for filtering data hosts
 */
export type DataHostFilters = z.infer<typeof DataHostFilters>;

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
  z.discriminatedUnion('key', [
    diff.describe('name', DataHost.shape['name']),
    diff.describe('enabled', DataHost.shape['enabled']),
    diff.describe(
      'requiredAuth.api_key',
      DataHost.shape['requiredAuth'].shape['api_key']
    ),
    diff.describe(
      'requiredAuth.customer_id',
      DataHost.shape['requiredAuth'].shape['customer_id']
    ),
    diff.describe(
      'requiredAuth.requestor_id',
      DataHost.shape['requiredAuth'].shape['requestor_id']
    ),
  ]),
  diff.describeNested('params', HarvestCatchAllParams),
]);
