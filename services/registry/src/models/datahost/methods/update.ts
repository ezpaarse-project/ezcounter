import { createId as cuid2 } from '@paralleldrive/cuid2';

import type { Prisma } from '@ezcounter/database';

import {
  type DataHostID,
  type DataHostRaw,
  type UpdateDataHost,
  queryDataHostRaw,
} from '../dto';

/**
 * Update data host
 *
 * @param data - The data host
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated data host
 */
export const updateDataHost = (
  data: Partial<UpdateDataHost> & { id: DataHostID },
  tx: Prisma.TransactionClient
): Promise<DataHostRaw> =>
  tx.dataHost.update({
    ...queryDataHostRaw,
    data,
    where: { id: data.id },
  });

/**
 * Make a data host local only
 *
 * @param id - The data host's id
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated data host
 */
export const unlinkDataHost = (
  id: DataHostID,
  tx: Prisma.TransactionClient
): Promise<DataHostRaw> =>
  tx.dataHost.update({
    ...queryDataHostRaw,
    data: {
      id: cuid2(),
      sourceURL: null,
    },
    where: { id },
  });
