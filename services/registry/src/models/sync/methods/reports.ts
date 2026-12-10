import { omit } from 'es-toolkit';

import type { Prisma } from '@ezcounter/database';

import { dbClient } from '~/lib/prisma';

import type { DataHostReportRaw } from '~/models/datahost-report/dto';
import type { DiffEntry } from '~/models/diff/dto';
import {
  createDataHostReport,
  doesDataHostReportExists,
  findAllDataHostReport,
  findOneDataHostReport,
  unsupportDataHostReport,
  updateDataHostReport,
} from '~/models/datahost-report/methods';
import { objectDiff } from '~/models/diff/methods';
import { addDiffToSyncHostAction } from '~/models/sync-activity/methods';

import type { DataHostReleaseSync, DataHostReportSync } from '../dto';

const READONLY_KEYS = [
  'createdAt',
  'updatedAt',
  'changes',
] as const satisfies (keyof DataHostReportRaw)[];
type Target = Omit<DataHostReportRaw, (typeof READONLY_KEYS)[number]>;

/**
 * Shorthand to resolve diff between two hosts
 *
 * @param source - The first host
 * @param target - The second host
 *
 * @returns AThe diff
 */
const safeDiff = (
  source: DataHostReportRaw,
  target: DataHostReportRaw
): DiffEntry[] =>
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
  source: DataHostReportRaw | null,
  input: DataHostReportSync
): DiffEntry[] =>
  objectDiff(omit(source ?? ({} as Record<string, unknown>), READONLY_KEYS), {
    // Fill default values
    params: {},
    ...input,
  } satisfies Target);

/**
 * Create or update report for host from source data
 *
 * @param syncId - The ID of the sync (used to log actions)
 * @param report - The sync data
 *
 * @returns Promise resolving when report is synced
 */
const upsertHostReport = (
  syncId: string,
  report: DataHostReportSync
): Promise<DataHostReportRaw> =>
  dbClient.$transaction(async (tx) => {
    const reportId = {
      dataHostId: report.dataHostId,
      releaseId: report.releaseId,
      reportId: report.reportId,
    };

    // Create if doesn't exists
    const exists = await doesDataHostReportExists(reportId, tx);
    // Stripping relations
    const input = report;

    if (!exists) {
      const created = await createDataHostReport(input, tx);
      await addDiffToSyncHostAction(
        {
          dataHostId: created.dataHostId,
          diff: updateDiff(null, input),
          syncId,
        },
        tx
      );

      return created;
    }

    // Skip if nothing changed
    const data = await findOneDataHostReport(reportId, tx);
    const diff = updateDiff(data, input);
    if (diff.length === 0) {
      return data;
    }

    // Apply changes
    const updated = await updateDataHostReport(input, tx);
    await addDiffToSyncHostAction(
      {
        dataHostId: report.dataHostId,
        diff,
        syncId,
      },
      tx
    );

    return updated;
  });

/**
 * Delete (mark as unsupported) report for host
 *
 * @param syncId - The ID of the sync (used to log actions)
 * @param report - The report
 * @param tx - The db client
 *
 * @returns Promise resolving when report is synced
 */
async function deleteDataHostReport(
  syncId: string,
  report: DataHostReportRaw,
  tx: Prisma.TransactionClient
): Promise<void> {
  const updated = await unsupportDataHostReport(
    {
      dataHostId: report.dataHostId,
      releaseId: report.releaseId as '5' | '5.1',
      reportId: report.reportId,
    },
    tx
  );

  await addDiffToSyncHostAction(
    {
      dataHostId: report.dataHostId,
      diff: safeDiff(report, updated),
      syncId,
    },
    tx
  );
}

/**
 * Sync reports of a host for a given release
 *
 * @param syncId - The ID of the sync (used to log actions)
 * @param release - The sync data
 */
export async function syncHostReports(
  syncId: string,
  release: DataHostReleaseSync
): Promise<void> {
  const syncedReports = new Set<string>();

  // Add new/existing data
  await Promise.all(
    release.availableReports.map(async (report) => {
      await upsertHostReport(syncId, report);
      syncedReports.add(report.reportId);
    })
  );

  // Clean old data
  await dbClient.$transaction(async (tx) => {
    const releases = await findAllDataHostReport(
      {
        dataHostId: release.dataHostId,
        releaseId: release.releaseId,
      },
      {},
      tx
    );

    return Promise.all(
      releases.map(async (rep) => {
        if (!syncedReports.has(rep.reportId)) {
          await deleteDataHostReport(syncId, rep, tx);
        }
      })
    );
  });
}
