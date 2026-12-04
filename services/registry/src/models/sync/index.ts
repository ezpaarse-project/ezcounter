import { z } from '@ezcounter/dto';

import type { SyncActivity, SyncError } from '~/models/sync-activity/dto';
import type { ISyncRemote } from '~/models/sync/source/types';
import { SyncActivityModel } from '~/models/sync-activity';
import { createSyncRemote } from '~/models/sync/source';

import { syncHosts } from './methods';

/**
 * Execute host sync
 *
 * @param sync - The sync to execute
 * @param handler - Remote to use when syncing
 *
 * @returns The activity of the sync once sync is done
 */
async function execute(
  sync: SyncActivity,
  handler: ISyncRemote
): Promise<SyncActivity> {
  let syncError: SyncError | null = null;

  try {
    await syncHosts(handler, sync.id);
  } catch (error) {
    let err = new Error('Something wrong happened', { cause: error });
    if (error instanceof Error) {
      err = error;
    }

    syncError = {
      cause: z.json().validate(err.cause) ? err.cause : undefined,
      code: err.name,
      message: err.message,
    };
  }

  const activities = new SyncActivityModel();
  return activities.update({
    error: syncError,
    id: sync.id,
    status: syncError ? 'error' : 'done',
    took: Date.now() - (sync.startedAt?.getTime() ?? 0),
  });
}

export class SyncModel {
  /**
   * The remote to sync data from
   *
   * `null` if not available
   */
  protected remote: Promise<ISyncRemote | null>;

  /**
   * Create a new model to sync data
   */
  constructor() {
    this.remote = createSyncRemote();
  }

  /**
   * Start a sync
   *
   * @returns Sync started and job
   */
  async start(): Promise<{ job: Promise<SyncActivity>; sync: SyncActivity }> {
    const handler = await this.remote;
    if (!handler) {
      const error = new Error('No remote configured');
      error.name = 'NoRemote';
      throw error;
    }

    const activities = new SyncActivityModel();

    if (await activities.findActive()) {
      const error = new Error('A sync is already in progress');
      error.name = 'SyncLock';
      throw error;
    }

    const sync = await activities.create({
      sourceUrl: handler.publicURL.href,
      startedAt: new Date(),
      status: 'processing',
    });

    return {
      job: execute(sync, handler),
      sync,
    };
  }
}
