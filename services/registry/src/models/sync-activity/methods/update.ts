import {
  Prisma,
  type RegistrySyncActivity,
  type RegistrySyncHostAction,
} from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import type { DataHostID } from '~/models/datahost/dto';
import type { DiffEntry } from '~/models/diff/dto';

import type { UpdateSyncActivity } from '../dto';

const logger = appLogger.child({ model: 'sync-activity', scope: 'models' });

/**
 * Update sync activity
 *
 * @param data - The sync activity
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated sync activity
 */
export async function updateSyncActivity(
  data: Partial<UpdateSyncActivity> & { id: string },
  tx: Prisma.TransactionClient
): Promise<RegistrySyncActivity> {
  const activity = await tx.registrySyncActivity.update({
    data: {
      ...data,
      error: data.error ?? Prisma.DbNull,
    },
    where: {
      id: data.id,
    },
  });

  logger.trace({
    action: 'updated',
    id: activity.id,
    msg: 'Updated sync activity',
  });

  return activity;
}

/**
 * Add diff entries to action of sync about host
 *
 * @param data - The action diff
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The created action
 */
export async function addDiffToSyncHostAction(
  data: {
    syncId: string;
    dataHostId: DataHostID;
    diff: DiffEntry[];
  },
  tx: Prisma.TransactionClient
): Promise<RegistrySyncHostAction> {
  const { diff } = (await tx.registrySyncHostAction.findUnique({
    select: { diff: true },
    where: {
      syncId_dataHostId: {
        dataHostId: data.dataHostId,
        syncId: data.syncId,
      },
    },
  })) ?? { diff: [] };

  // Using upsert to add an action if host didn't changed
  return tx.registrySyncHostAction.upsert({
    create: {
      dataHostId: data.dataHostId,
      diff: data.diff,
      syncId: data.syncId,
      type: 'updated',
    },
    update: {
      // @ts-expect-error - Prisma types are a pain
      diff: { set: [...diff, ...data.diff] },
    },
    where: {
      syncId_dataHostId: {
        dataHostId: data.dataHostId,
        syncId: data.syncId,
      },
    },
  });
}
