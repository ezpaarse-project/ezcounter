import type { DataHostRelease, Prisma } from '@ezcounter/database';
import { buildDateFilter, buildQueryFilter } from '@ezcounter/database/filters';

import type { PaginationParams } from '~/lib/prisma';

import type { DataHostID } from '~/models/datahost/dto';

import {
  type DataHostReleaseFilters,
  type DataHostReleaseID,
  type DataHostReleaseRaw,
  queryDataHostReleaseRaw,
} from '../dto';

/**
 * Build the WHERE clause of a query using filters
 *
 * @param filters - The filters to apply
 *
 * @returns The WHERE clause
 */
const buildWhereClause = (
  filters: DataHostReleaseFilters
): Prisma.DataHostReleaseWhereInput => ({
  OR: buildQueryFilter<DataHostRelease>(['baseURL'], filters),
  compliant: filters.compliant,
  createdAt: buildDateFilter<DataHostRelease>('createdAt', filters),
  supported: filters.supported,
  updatedAt: buildDateFilter<DataHostRelease>('updatedAt', filters),
});

/**
 * Get all releases supported by a data host with pagination options
 *
 * @param dataHostId - The id of the host
 * @param query - Filters and pagination to apply (if any)
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The releases
 */
export const findAllDataHostRelease = (
  dataHostId: DataHostID,
  query: PaginationParams & DataHostReleaseFilters,
  tx: Prisma.TransactionClient
): Promise<DataHostReleaseRaw[]> =>
  tx.dataHostRelease.findMany({
    ...queryDataHostReleaseRaw,
    orderBy: query.orderBy,
    skip: query.skip,
    take: query.take,
    where: {
      ...buildWhereClause(query),
      dataHostId,
    },
  });

/**
 * Count all releases supported by a data host
 *
 * @param dataHostId - The id of the host
 * @param query - Filters to apply (if any)
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The count of releases matching filters
 */
export async function countAllDataHostRelease(
  dataHostId: DataHostID,
  query: DataHostReleaseFilters,
  tx: Prisma.TransactionClient
): Promise<number> {
  const { releaseId: count } = await tx.dataHostRelease.count({
    select: { releaseId: true },
    where: {
      ...buildWhereClause(query),
      dataHostId,
    },
  });

  return count;
}

/**
 * Check for the existence of a release supported by a data host
 *
 * @param id - The id of the release
 * @param tx - The DB client (can be a transaction)
 *
 * @returns If the release is supported
 */
export async function doesDataHostReleaseExists(
  id: DataHostReleaseID,
  tx: Prisma.TransactionClient
): Promise<boolean> {
  const { releaseId: count } = await tx.dataHostRelease.count({
    select: { releaseId: true },
    where: {
      dataHostId: id.dataHostId,
      releaseId: id.releaseId,
    },
  });

  return count > 0;
}

/**
 * Get one release supported by a data host
 *
 * @param id - The id of the release
 * @param tx - The DB client (can be a transaction)
 * @param includes - The relations to include
 *
 * @returns The release
 */
export const findOneDataHostRelease = (
  id: DataHostReleaseID,
  tx: Prisma.TransactionClient
): Promise<DataHostReleaseRaw> =>
  tx.dataHostRelease.findUniqueOrThrow({
    ...queryDataHostReleaseRaw,
    where: {
      dataHostId_releaseId: {
        dataHostId: id.dataHostId,
        releaseId: id.releaseId,
      },
    },
  });
