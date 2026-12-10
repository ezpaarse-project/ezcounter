import { applyDataHostReleaseChanges } from '~/models/datahost-release/methods';
import { applyDiff } from '~/models/diff/methods';

import { DataHost, DataHostDiffEntry, type DataHostRaw } from '../dto/read';

/**
 * Helper to apply changes on a host
 *
 * Also resolve available releases ids
 *
 * @param host - The host with changes
 *
 * @returns The host with list of id applied
 */
export function applyDataHostChanges(host: DataHostRaw): DataHost {
  let target = DataHost.parse({
    ...host,
    _appliedChanges: [],
    _availableReleaseIds: [],
    availableReleases: undefined,
    changes: undefined,
  });

  const appliedChanges: string[] = [];

  // Apply changes to host
  for (const current of host.changes) {
    const diff = current.diff.filter((entry) =>
      DataHostDiffEntry.validate(entry)
    );

    if (diff.length > 0) {
      target = applyDiff(target, diff);

      appliedChanges.push(current.id);
    }
  }

  // Keep track of applied changes
  // oxlint-disable-next-line no-underscore-dangle
  target._appliedChanges = appliedChanges;

  // Resolve releases
  // oxlint-disable-next-line no-underscore-dangle
  target._availableReleaseIds = host.availableReleases
    .map((release) => applyDataHostReleaseChanges(release))
    .filter(({ supported }) => supported)
    .map(({ releaseId }) => releaseId)
    .toSorted();

  return target;
}
