import type { Prisma } from '@ezcounter/database';
import { HarvestCatchAllParams } from '@ezcounter/dto/harvest';
import { z } from '@ezcounter/dto/lib/zod';
import { DataHostReport } from '@ezcounter/dto/models/datahost-report';

import { prepareDiffFor } from '~/models/diff';
import { DiffEntry } from '~/models/diff/dto';

const diff = prepareDiffFor<DataHostReport>();
export { DataHostReport } from '@ezcounter/dto/models/datahost-report';
/**
 * Prisma Query to get report before case
 */
export const queryDataHostReportRaw = {
  include: {
    changes: {
      orderBy: { createdAt: 'asc' },
    },
  },
} as const satisfies Prisma.DataHostReportDefaultArgs;

/**
 * Type for a report before cast
 */
export type DataHostReportRaw = Prisma.DataHostReportGetPayload<
  typeof queryDataHostReportRaw
>;

/**
 * Validation for a change on a release
 */
export const DataHostReportChange = z.object({
  createdAt: z.coerce.date().describe('Creation date'),

  dataHostId: DataHostReport.shape.dataHostId,

  diff: z.array(DiffEntry).min(1).describe('Modifications to apply to release'),

  id: z.string().describe('ID of the change'),

  releaseId: DataHostReport.shape.releaseId,

  reportId: DataHostReport.shape.reportId,
});

/**
 * Type for a change on a release
 */
export type DataHostReportChange = z.infer<typeof DataHostReportChange>;

/**
 * Validation for a modification part of a Data Host
 */
export const DataHostReportDiffEntry = z.union([
  z.discriminatedUnion('key', [
    diff.describe(
      'firstMonthAvailable',
      DataHostReport.shape['firstMonthAvailable']
    ),
    diff.describe(
      'lastMonthAvailable',
      DataHostReport.shape['lastMonthAvailable']
    ),
    diff.describe('supported', DataHostReport.shape['supported']),
  ]),
  diff.describeNested('params', HarvestCatchAllParams),
]);
