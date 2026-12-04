import type { Prisma } from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import type {
  CreateDataHostRelease,
  CreateDataHostReleaseChange,
  DataHostReleaseRaw,
} from '../dto';

const logger = appLogger.child({ model: 'datahost-release', scope: 'models' });

/**
 * Create release supported by data host
 *
 * @param data - The release
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The created release
 */
export async function createDataHostRelease(
  data: CreateDataHostRelease,
  tx: Prisma.TransactionClient
): Promise<DataHostReleaseRaw> {
  const release = await tx.dataHostRelease.create({
    data,
    include: {
      changes: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  logger.trace({
    action: 'created',
    id: {
      dataHostId: release.dataHostId,
      releaseId: release.releaseId,
    },
    msg: 'Created data host release',
  });

  return release;
}

/**
 * Create a change on a release supported by data host
 *
 * @param data - The change
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The created change
 */
export const createDataHostReleaseChange = (
  data: CreateDataHostReleaseChange,
  tx: Prisma.TransactionClient
): Promise<Prisma.DataHostReleaseChangeGetPayload<null>> =>
  tx.dataHostReleaseChange.create({
    data,
  });
