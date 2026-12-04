import type { Prisma } from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import type { DataHostReleaseID } from '../dto';
import { doesDataHostReleaseExists } from './read';

const logger = appLogger.child({ model: 'datahost-release', scope: 'models' });

/**
 * Delete registered release supported by data host
 *
 * @param id - The id of the host
 * @param client - The DB client (can be a transaction)
 *
 * @returns If release support was removed
 */
export const deleteDataHostRelease = (
  id: DataHostReleaseID,
  client: Prisma.TransactionClient
): Promise<boolean> =>
  client.$transaction(async (tx) => {
    if (!(await doesDataHostReleaseExists(id, tx))) {
      return false;
    }

    await tx.dataHostRelease.delete({
      where: {
        dataHostId_releaseId: {
          dataHostId: id.dataHostId,
          releaseId: id.releaseId,
        },
      },
    });

    logger.trace({
      action: 'deleted',
      id,
      msg: 'Deleted data host release',
    });

    return true;
  });
