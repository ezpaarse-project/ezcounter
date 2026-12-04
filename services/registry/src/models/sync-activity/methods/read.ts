import type { Prisma, RegistrySyncActivity } from '@ezcounter/database';

import type { PaginationParams } from '~/lib/prisma';

/**
 * Get all sync activities with pagination options
 *
 * @param query - Filters and pagination to apply (if any)
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The activities
 */
export const findAllSyncActivity = (
  query: PaginationParams,
  tx: Prisma.TransactionClient
): Promise<RegistrySyncActivity[]> =>
  tx.registrySyncActivity.findMany({
    orderBy: query.orderBy,
    skip: query.skip,
    take: query.take,
  });

/**
 * Count all sync activities available
 *
 * @param query - Filters to apply (if any)
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The count of sync activities matching filters
 */
export async function countAllSyncActivity(
  query: null,
  tx: Prisma.TransactionClient
): Promise<number> {
  const { id: count } = await tx.registrySyncActivity.count({
    select: { id: true },
  });

  return count;
}

/**
 * Check for the existence of a sync activity
 *
 * @param id - The id of the activity
 * @param tx - The DB client (can be a transaction)
 *
 * @returns If the activity exists
 */
export async function doesSyncActivityExists(
  id: string,
  tx: Prisma.TransactionClient
): Promise<boolean> {
  const { id: count } = await tx.registrySyncActivity.count({
    select: { id: true },
    where: { id },
  });

  return count > 0;
}

/**
 * Get one sync activity
 *
 * @param id - The id of the activity
 * @param tx - The DB client (can be a transaction)
 * @param includes - The relations to include
 *
 * @returns The activity
 */
export const findOneSyncActivity = (
  id: string,
  tx: Prisma.TransactionClient
): Promise<
  Prisma.RegistrySyncActivityGetPayload<{
    include: { hostActions: { include: { dataHost: true } } };
  }>
> =>
  tx.registrySyncActivity.findUniqueOrThrow({
    include: {
      hostActions: {
        include: {
          dataHost: true,
        },
      },
    },
    where: { id },
  });

/**
 * Get the first active sync activity
 *
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The activity or null if not found
 */
export const findActiveSyncActivity = (
  tx: Prisma.TransactionClient
): Promise<Prisma.RegistrySyncActivityGetPayload<{
  include: { hostActions: { include: { dataHost: true } } };
}> | null> =>
  tx.registrySyncActivity.findFirst({
    include: {
      hostActions: {
        include: {
          dataHost: true,
        },
      },
    },
    where: { status: { in: ['pending', 'processing'] } },
  });
