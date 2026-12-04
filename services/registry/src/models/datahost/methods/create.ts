import type { Prisma } from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import {
  type CreateDataHost,
  type CreateDataHostChange,
  type DataHostRaw,
  queryDataHostRaw,
} from '../dto';

const logger = appLogger.child({ model: 'datahost', scope: 'models' });

/**
 * Create data host
 *
 * @param data - The data host
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The created data host
 */
export async function createDataHost(
  data: CreateDataHost,
  tx: Prisma.TransactionClient
): Promise<DataHostRaw> {
  const host = await tx.dataHost.create({
    ...queryDataHostRaw,
    data,
  });

  logger.trace({
    action: 'created',
    id: host.id,
    msg: 'Created data host',
  });

  return host;
}

/**
 * Create a change on a data host
 *
 * @param data - The change
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The created change
 */
export const createDataHostChange = (
  data: CreateDataHostChange,
  tx: Prisma.TransactionClient
): Promise<Prisma.DataHostChangeGetPayload<null>> =>
  tx.dataHostChange.create({
    data,
  });
