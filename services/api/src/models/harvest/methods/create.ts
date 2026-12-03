import { Prisma } from '@ezcounter/database';
import { createBufferedAsyncFunction } from '@ezcounter/toolbox/utils';

import { appLogger } from '~/lib/logger';

import type { CreateHarvestJob } from '../dto';

const logger = appLogger.child({ model: 'harvest', scope: 'models' });

/**
 * Create many Harvest Jobs
 *
 * @param items - The harvest jobs to create
 * @param requestId - The ID of the request
 * @param client - The DB client (can be a transaction)
 */
export async function createManyHarvestJob(
  items: CreateHarvestJob[],
  client: Prisma.TransactionClient
): Promise<void> {
  const buffer = createBufferedAsyncFunction<Prisma.HarvestJobCreateManyInput>(
    (buf) =>
      client.harvestJob.createMany({
        data: buf.map((item) => ({
          ...item,
          error: item.error ?? Prisma.DbNull,
        })),
      }),
    100
  );

  await buffer.push(
    ...items.map((item) => ({
      ...item,
      error: item.error ?? Prisma.DbNull,
    }))
  );

  await buffer.flush();

  logger.trace({
    action: 'Created',
    count: items.length,
    msg: 'Created multiple harvests',
  });
}
