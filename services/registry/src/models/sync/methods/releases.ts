import { omit } from 'es-toolkit';

import type { Prisma } from '@ezcounter/database';

import { dbClient } from '~/lib/prisma';

import type { DataHostReleaseRaw } from '~/models/datahost-release/dto';
import type { DiffEntry } from '~/models/diff/dto';
import {
  createDataHostRelease,
  doesDataHostReleaseExists,
  findAllDataHostRelease,
  findOneDataHostRelease,
  unsupportDataHostRelease,
  updateDataHostRelease,
} from '~/models/datahost-release/methods';
import { objectDiff } from '~/models/diff/methods';
import { addDiffToSyncHostAction } from '~/models/sync-activity/methods';

import type { DataHostReleaseSync, DataHostSync } from '../dto';
import { syncHostReports } from './reports';

const READONLY_KEYS = [
  'createdAt',
  'updatedAt',
  'changes',
] as const satisfies (keyof DataHostReleaseRaw)[];
type Target = Omit<DataHostReleaseRaw, (typeof READONLY_KEYS)[number]>;

/**
 * Shorthand to resolve diff between two releases
 *
 * @param source The first release
 * @param target The second release
 *
 * @returns AThe diff
 */
const safeDiff = (
  source: DataHostReleaseRaw,
  target: DataHostReleaseRaw
): DiffEntry[] =>
  objectDiff(omit(source, READONLY_KEYS), omit(target, READONLY_KEYS));

/**
 * Shorthand to resolve diff between source and update data
 *
 * @param source The source
 * @param input The update data (without relations)
 *
 * @returns The diff
 */
const updateDiff = (
  source: DataHostReleaseRaw | null,
  input: Omit<DataHostReleaseSync, 'availableReports'>
): DiffEntry[] =>
  objectDiff(omit(source ?? ({} as Record<string, unknown>), READONLY_KEYS), {
    // Fill default values
    availableSince: null,
    compliant: false,
    params: {},
    paramsSeparator: '|',
    periodFormat: 'yyyy-MM-dd',
    requiredAuth: {},
    supported: true,
    ...input,
  } satisfies Target);

/**
 * Create or update release for host from source data
 *
 * @param syncId - The ID of the sync (used to log actions)
 * @param release - The sync data
 *
 * @returns Promise resolving when release is synced
 */
const upsertHostRelease = (
  syncId: string,
  release: DataHostReleaseSync
): Promise<DataHostReleaseRaw> =>
  dbClient.$transaction(async (tx) => {
    const releaseId = {
      dataHostId: release.dataHostId,
      releaseId: release.releaseId,
    };

    // Create if doesn't exists
    const exists = await doesDataHostReleaseExists(releaseId, tx);
    // Stripping relations
    const input = omit(release, ['availableReports']);

    if (!exists) {
      const created = await createDataHostRelease(input, tx);
      await addDiffToSyncHostAction(
        {
          dataHostId: release.dataHostId,
          diff: updateDiff(null, input),
          syncId,
        },
        tx
      );

      return created;
    }

    // Skip if nothing changed
    const data = await findOneDataHostRelease(releaseId, tx);
    const diff = updateDiff(data, input);
    if (diff.length <= 0) {
      return data;
    }

    // Apply changes
    const updated = await updateDataHostRelease(input, tx);
    await addDiffToSyncHostAction(
      {
        dataHostId: release.dataHostId,
        diff,
        syncId,
      },
      tx
    );

    return updated;
  });

/**
 * Delete (mark as unsupported) release for host
 *
 * @param syncId - The ID of the sync (used to log actions)
 * @param release - The release
 * @param tx - The db client
 *
 * @returns Promise resolving when release is synced
 */
async function deleteDataHostRelease(
  syncId: string,
  release: DataHostReleaseRaw,
  tx: Prisma.TransactionClient
): Promise<void> {
  const updated = await unsupportDataHostRelease(
    {
      dataHostId: release.dataHostId,
      releaseId: release.releaseId as '5' | '5.1',
    },
    tx
  );

  await addDiffToSyncHostAction(
    {
      dataHostId: release.dataHostId,
      diff: safeDiff(release, updated),
      syncId,
    },
    tx
  );
}

/**
 * Sync releases of a host
 *
 * @param syncId - The ID of the sync (used to log actions)
 * @param host - The sync data
 */
export async function syncHostReleases(
  syncId: string,
  host: DataHostSync
): Promise<void> {
  const syncedReleases = new Set<string>();

  // Add new/existing data
  await Promise.all(
    host.availableReleases.map(async (rel) => {
      await upsertHostRelease(syncId, rel);
      await syncHostReports(syncId, rel);
      syncedReleases.add(rel.releaseId);
    })
  );

  // Clean old data
  await dbClient.$transaction(async (tx) => {
    const releases = await findAllDataHostRelease(host.id, {}, tx);

    return Promise.all(
      releases.map(async (rel) => {
        if (rel.supported && !syncedReleases.has(rel.releaseId)) {
          await deleteDataHostRelease(syncId, rel, tx);
        }
      })
    );
  });
}
