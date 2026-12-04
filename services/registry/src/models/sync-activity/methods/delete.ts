import type { Prisma } from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import { doesSyncActivityExists } from './read';

const logger = appLogger.child({ model: 'sync-activity', scope: 'models' });

/**
 * Delete registered data host
 *
 * @param id - The id of the host
 * @param client - The DB client (can be a transaction)
 *
 * @returns If release supports was removed
 */
export const deleteSyncActivity = (
  id: string,
  client: Prisma.TransactionClient
): Promise<boolean> =>
  client.$transaction(async (tx) => {
    if (!(await doesSyncActivityExists(id, tx))) {
      return false;
    }

    await tx.registrySyncActivity.delete({
      where: {
        id,
      },
    });

    logger.trace({
      action: 'deleted',
      id,
      msg: 'Deleted sync activity',
    });

    return true;
  });
