import { createId as cuid2 } from '@paralleldrive/cuid2';

import type { Prisma } from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import {
  type DataHostID,
  type DataHostRaw,
  type UpdateDataHost,
  queryDataHostRaw,
} from '../dto';

const logger = appLogger.child({ model: 'datahost', scope: 'models' });

/**
 * Update data host
 *
 * @param data - The data host
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated data host
 */
export async function updateDataHost(
  data: Partial<UpdateDataHost> & { id: DataHostID },
  tx: Prisma.TransactionClient
): Promise<DataHostRaw> {
  const host = await tx.dataHost.update({
    ...queryDataHostRaw,
    data,
    where: { id: data.id },
  });

  logger.trace({
    action: 'updated',
    id: host.id,
    msg: 'Updated data host',
  });

  return host;
}

/**
 * Make a data host local only
 *
 * @param id - The data host's id
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated data host
 */
export async function unlinkDataHost(
  id: DataHostID,
  tx: Prisma.TransactionClient
): Promise<DataHostRaw> {
  const host = await tx.dataHost.update({
    ...queryDataHostRaw,
    data: {
      id: cuid2(),
      sourceURL: null,
    },
    where: { id },
  });

  logger.trace({
    action: 'updated',
    id,
    msg: 'Updated data host, is now local',
  });

  return host;
}
