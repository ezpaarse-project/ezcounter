import type { DataHostRelease, Prisma } from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import type { DataHostReleaseID, DataHostReleaseRaw } from '../dto';

const logger = appLogger.child({ model: 'datahost-release', scope: 'models' });

/**
 * Update a release supported by a data host
 *
 * @param data - The release
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated release
 */
export async function updateDataHostRelease(
  data: Partial<DataHostRelease> & DataHostReleaseID,
  tx: Prisma.TransactionClient
): Promise<DataHostReleaseRaw> {
  const release = await tx.dataHostRelease.update({
    data: {
      ...data,
      params: data.params == null ? undefined : data.params,
      requiredAuth: data.requiredAuth == null ? undefined : data.requiredAuth,
    },
    include: {
      changes: {
        orderBy: { createdAt: 'asc' },
      },
    },
    where: {
      dataHostId_releaseId: {
        dataHostId: data.dataHostId,
        releaseId: data.releaseId,
      },
    },
  });

  logger.trace({
    action: 'updated',
    id: {
      dataHostId: release.dataHostId,
      releaseId: release.releaseId,
    },
    msg: 'Updated data host release',
  });

  return release;
}

/**
 * Mark a release as unsupported by the data host
 *
 * @param id - The release id
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated release
 */
export async function unsupportDataHostRelease(
  id: DataHostReleaseID,
  tx: Prisma.TransactionClient
): Promise<DataHostReleaseRaw> {
  const release = await tx.dataHostRelease.update({
    data: {
      supported: false,
    },
    include: {
      changes: {
        orderBy: { createdAt: 'asc' },
      },
    },
    where: {
      dataHostId_releaseId: {
        dataHostId: id.dataHostId,
        releaseId: id.releaseId,
      },
    },
  });

  logger.trace({
    action: 'updated',
    id,
    msg: 'Updated data host release, is now unsupported',
  });

  return release;
}
