import type { DataHost, DataHostRelease, Prisma } from '@ezcounter/database';
import { buildDateFilter, buildQueryFilter } from '@ezcounter/database/filters';

import type { PaginationParams } from '~/lib/prisma';

import {
  type DataHostFilters,
  type DataHostRaw,
  queryDataHostRaw,
} from '../dto';

/**
 * Build the WHERE clause of a query using filters
 *
 * @param filters - The filters to apply
 *
 * @returns The WHERE clause
 */
const buildWhereClause = (
  filters: DataHostFilters
): Prisma.DataHostWhereInput => {
  let sourceURL;
  if (filters.remote != null) {
    sourceURL = filters.remote ? { not: null } : null;
  }

  return {
    OR: filters.q
      ? [
          ...buildQueryFilter<DataHost>(['name'], filters),
          // Allowing to query by baseURL
          {
            availableReleases: {
              some: {
                OR: buildQueryFilter<DataHostRelease>(['baseURL'], filters),
              },
            },
          },
        ]
      : undefined,
    createdAt: buildDateFilter<DataHost>('createdAt', filters),
    enabled: filters.enabled,
    // oxlint-disable-next-line no-nested-ternary
    sourceURL,
    updatedAt: buildDateFilter<DataHost>('updatedAt', filters),
  };
};

/**
 * Get all data hosts with pagination options
 *
 * @param query - Filters and pagination to apply (if any)
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The hosts
 */
export const findAllDataHost = (
  query: PaginationParams & DataHostFilters,
  tx: Prisma.TransactionClient
): Promise<DataHostRaw[]> =>
  tx.dataHost.findMany({
    ...queryDataHostRaw,
    orderBy: query.orderBy,
    skip: query.skip,
    take: query.take,
    where: buildWhereClause(query),
  });

/**
 * Scroll through all data hosts with pagination options
 *
 * @param query - Filters and pagination to apply (if any)
 * @param tx - The DB client (can be a transaction)
 *
 * @yields The hosts
 */
export async function* scrollAllDataHosts(
  query: Omit<PaginationParams, 'skip'> & DataHostFilters,
  tx: Prisma.TransactionClient
): AsyncGenerator<DataHostRaw, void, unknown> {
  // oxlint-disable-next-line no-magic-numbers
  const take = query.take || 10;
  let skip = 0;

  while (true) {
    // oxlint-disable-next-line no-await-in-loop
    const hosts = await tx.dataHost.findMany({
      ...queryDataHostRaw,
      orderBy: query.orderBy || { createdAt: 'asc' },
      skip,
      take,
      where: buildWhereClause(query),
    });

    if (hosts.length === 0) {
      break;
    }

    yield* hosts;

    skip += take;
  }
}

/**
 * Count all data hosts available
 *
 * @param query - Filters to apply (if any)
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The count of data hosts matching filters
 */
export async function countAllDataHost(
  query: DataHostFilters,
  tx: Prisma.TransactionClient
): Promise<number> {
  const { id: count } = await tx.dataHost.count({
    select: { id: true },
    where: buildWhereClause(query),
  });

  return count;
}

/**
 * Check for the existence of a data host
 *
 * @param id - The id of the host
 * @param tx - The DB client (can be a transaction)
 *
 * @returns If the host exists
 */
export async function doesDataHostExists(
  id: string,
  tx: Prisma.TransactionClient
): Promise<boolean> {
  const { id: count } = await tx.dataHost.count({
    select: { id: true },
    where: { id },
  });

  return count > 0;
}

/**
 * Get one data host
 *
 * @param id - The id of the host
 * @param tx - The DB client (can be a transaction)
 * @param includes - The relations to include
 *
 * @returns The host
 */
export const findOneDataHost = (
  id: string,
  tx: Prisma.TransactionClient
): Promise<DataHostRaw> =>
  tx.dataHost.findUniqueOrThrow({
    ...queryDataHostRaw,
    where: { id },
  });
