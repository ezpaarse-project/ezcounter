import {
  Prisma,
  type RegistrySyncActivity,
  type RegistrySyncHostAction,
} from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import type { CreateSyncActivity, CreateSyncHostAction } from '../dto';

const logger = appLogger.child({ model: 'sync-activity', scope: 'models' });

/**
 * Create sync activity
 *
 * @param data - The sync activity
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The created sync activity
 */
export async function createSyncActivity(
  data: CreateSyncActivity,
  tx: Prisma.TransactionClient
): Promise<RegistrySyncActivity> {
  const activity = await tx.registrySyncActivity.create({
    data: {
      ...data,
      error: data.error ?? Prisma.DbNull,
    },
  });

  logger.trace({
    action: 'created',
    id: activity.id,
    msg: 'Created sync activity',
  });

  return activity;
}

/**
 * Create action of sync about host
 *
 * @param data - The action
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The created action
 */
export const createSyncHostAction = (
  data: CreateSyncHostAction,
  tx: Prisma.TransactionClient
): Promise<RegistrySyncHostAction> =>
  tx.registrySyncHostAction.create({
    data,
  });
