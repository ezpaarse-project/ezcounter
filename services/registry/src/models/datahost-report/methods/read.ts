import type { DataHostReport, Prisma } from '@ezcounter/database';
import { buildDateFilter, buildQueryFilter } from '@ezcounter/database/filters';

import type { PaginationParams } from '~/lib/prisma';

import type { DataHostReleaseID } from '~/models/datahost-release/dto';

import {
  type DataHostReportFilters,
  type DataHostReportID,
  type DataHostReportRaw,
  queryDataHostReportRaw,
} from '../dto';

/**
 * Build the WHERE clause of a query using filters
 *
 * @param filters - The filters to apply
 *
 * @returns The WHERE clause
 */
const buildWhereClause = (
  filters: DataHostReportFilters
): Prisma.DataHostReportWhereInput => ({
  OR: buildQueryFilter<DataHostReport>(['reportId'], filters),
  createdAt: buildDateFilter<DataHostReport>('createdAt', filters),
  supported: filters.supported,
  updatedAt: buildDateFilter<DataHostReport>('updatedAt', filters),
});

/**
 * Get all reports supported by a data host for a given release with pagination options
 *
 * @param releaseId - The id of the release
 * @param query - Filters and pagination to apply (if any)
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The reports
 */
export const findAllDataHostReport = (
  releaseId: DataHostReleaseID,
  query: PaginationParams & DataHostReportFilters,
  tx: Prisma.TransactionClient
): Promise<DataHostReportRaw[]> =>
  tx.dataHostReport.findMany({
    ...queryDataHostReportRaw,
    orderBy: query.orderBy,
    skip: query.skip,
    take: query.take,
    where: {
      ...buildWhereClause(query),
      dataHostId: releaseId.dataHostId,
      releaseId: releaseId.releaseId,
    },
  });

/**
 * Count all reports supported by a data host for a given release
 *
 * @param releaseId - The id of the report
 * @param query - Filters to apply (if any)
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The count of reports matching filters
 */
export async function countAllDataHostReport(
  releaseId: DataHostReleaseID,
  query: DataHostReportFilters,
  tx: Prisma.TransactionClient
): Promise<number> {
  const { reportId: count } = await tx.dataHostReport.count({
    select: { reportId: true },
    where: {
      ...buildWhereClause(query),
      dataHostId: releaseId.dataHostId,
      releaseId: releaseId.releaseId,
    },
  });

  return count;
}

/**
 * Check for the existence of a report supported by a data host for a given release
 *
 * @param id - The id of the report
 * @param tx - The DB client (can be a transaction)
 *
 * @returns If the report is supported
 */
export async function doesDataHostReportExists(
  id: DataHostReportID,
  tx: Prisma.TransactionClient
): Promise<boolean> {
  const { reportId: count } = await tx.dataHostReport.count({
    select: { reportId: true },
    where: {
      dataHostId: id.dataHostId,
      releaseId: id.releaseId,
      reportId: id.reportId,
    },
  });

  return count > 0;
}

/**
 * Get one report supported by a data host for a given release
 *
 * @param id - The id of the report
 * @param tx - The DB client (can be a transaction)
 * @param includes - The relations to include
 *
 * @returns The report
 */
export const findOneDataHostReport = (
  id: DataHostReportID,
  tx: Prisma.TransactionClient
): Promise<DataHostReportRaw> =>
  tx.dataHostReport.findUniqueOrThrow({
    ...queryDataHostReportRaw,
    where: {
      dataHostId_releaseId_reportId: {
        dataHostId: id.dataHostId,
        releaseId: id.releaseId,
        reportId: id.reportId,
      },
    },
  });
