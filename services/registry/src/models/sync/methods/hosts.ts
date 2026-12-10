import { omit } from 'es-toolkit/object';

import type { Prisma } from '@ezcounter/database';

import { dbClient } from '~/lib/prisma';

import type { DataHostRaw } from '~/models/datahost/dto';
import type { DiffEntry } from '~/models/diff/dto';
import type { ISyncRemote } from '~/models/sync/source/types';
import {
  createDataHost,
  doesDataHostExists,
  findOneDataHost,
  scrollAllDataHosts,
  unlinkDataHost,
  updateDataHost,
} from '~/models/datahost/methods';
import { objectDiff } from '~/models/diff/methods';
import { createSyncHostAction } from '~/models/sync-activity/methods';

import type { DataHostSync } from '../dto';
import { syncHostReleases } from './releases';

const READONLY_KEYS = [
  'createdAt',
  'updatedAt',
  'changes',
  'availableReleases',
] as const satisfies (keyof DataHostRaw)[];
type Target = Omit<DataHostRaw, (typeof READONLY_KEYS)[number]>;

/**
 * Shorthand to resolve diff between two hosts
 *
 * @param source - The first host
 * @param target - The second host
 *
 * @returns AThe diff
 */
const safeDiff = (source: DataHostRaw, target: DataHostRaw): DiffEntry[] =>
  objectDiff(omit(source, READONLY_KEYS), omit(target, READONLY_KEYS));

/**
 * Shorthand to resolve diff between source and update data
 *
 * @param source - The source
 * @param input - The update data (without relations)
 *
 * @returns The diff
 */
const updateDiff = (
  source: DataHostRaw | null,
  input: Omit<DataHostSync, 'availableReleases'>
): DiffEntry[] =>
  objectDiff(omit(source ?? ({} as Record<string, unknown>), READONLY_KEYS), {
    // Fill default values
    enabled: true,
    params: {},
    requiredAuth: { api_key: false, customer_id: false, requestor_id: false },
    sourceURL: null,
    ...input,
  } satisfies Target);

/**
 * Create or update host from source data
 *
 * @param syncId - The ID of the sync (used to log actions)
 * @param host - The sync data
 *
 * @returns Promise resolving when host is synced
 */
const upsertHost = (syncId: string, host: DataHostSync): Promise<DataHostRaw> =>
  dbClient.$transaction(async (tx) => {
    // Create if doesn't exists
    const exists = await doesDataHostExists(host.id, tx);
    // Stripping relations
    const input = omit(host, ['availableReleases']);

    if (!exists) {
      const created = await createDataHost(input, tx);
      await createSyncHostAction(
        {
          dataHostId: created.id,
          diff: updateDiff(null, input),
          syncId,
          type: 'created',
        },
        tx
      );

      return created;
    }

    // Skip if nothing changed
    const data = await findOneDataHost(input.id, tx);
    const diff = updateDiff(data, input);
    if (diff.length === 0) {
      return data;
    }

    // Apply changes
    const updated = await updateDataHost(input, tx);
    await createSyncHostAction(
      {
        dataHostId: data.id,
        diff,
        syncId,
        type: 'updated',
      },
      tx
    );

    return updated;
  });

/**
 * Delete (mark as local) host
 *
 * @param syncId - The ID of the sync (used to log actions)
 * @param host - The host
 * @param tx - The db client
 *
 * @returns Promise resolving when host is synced
 */
async function deleteDataHost(
  syncId: string,
  host: DataHostRaw,
  tx: Prisma.TransactionClient
): Promise<void> {
  const updated = await unlinkDataHost(host.id, tx);

  await createSyncHostAction(
    {
      dataHostId: host.id,
      diff: safeDiff(host, updated),
      syncId,
      type: 'unlinked',
    },
    tx
  );
}

/**
 * Sync hosts and their supported data from source
 *
 * @param remote - The remote to sync
 * @param syncId - The id of the sync
 */
export async function syncHosts(
  remote: ISyncRemote,
  syncId: string
): Promise<void> {
  if (!remote) {
    throw new Error('No remote is set');
  }

  const syncedHosts = new Set<string>();

  // Add new/existing data
  for await (const host of remote.fetchHostSyncData()) {
    await upsertHost(syncId, host);
    await syncHostReleases(syncId, host);
    syncedHosts.add(host.id);
  }

  // Clean old data
  await dbClient.$transaction(async (tx) => {
    const hosts = scrollAllDataHosts({}, tx);
    for await (const host of hosts) {
      if (!syncedHosts.has(host.id) && host.sourceURL === null) {
        await deleteDataHost(syncId, host, tx);
      }
    }
  });
}
