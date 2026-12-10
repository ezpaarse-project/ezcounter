import type { DataHostRelease } from '~/models/datahost-release/dto';
import type { DataHostReport } from '~/models/datahost-report/dto';
import type { DataHost } from '~/models/datahost/dto';
import type {
  DataHostReleaseSync,
  DataHostReportSync,
  DataHostSync,
} from '~/models/sync/dto';

/**
 * Format a ezCOUNTER DataHostReport into sync data
 *
 * @param report - The report
 *
 * @returns The data needed to sync a report of the data host
 */
export const formatReport = (report: DataHostReport): DataHostReportSync => ({
  dataHostId: report.dataHostId,
  firstMonthAvailable: report.firstMonthAvailable,
  lastMonthAvailable: report.lastMonthAvailable,
  params: report.params,
  releaseId: report.releaseId,
  reportId: report.reportId,
  supported: report.supported,
});

/**
 * Format a ezCOUNTER DataHostRelease into sync data
 *
 * @param release - The release
 * @param availableReports - The reports of the release
 *
 * @returns The data needed to sync a release of the data host
 */
export const formatRelease = (
  release: DataHostRelease,
  availableReports: DataHostReportSync[] = []
): DataHostReleaseSync => ({
  availableReports,
  availableSince: release.availableSince,
  baseURL: release.baseURL,
  compliant: release.compliant,
  dataHostId: release.dataHostId,
  params: release.params,
  paramsSeparator: release.paramsSeparator,
  periodFormat: release.periodFormat,
  releaseId: release.releaseId,
  supported: release.supported,
});

/**
 * Format a ezCOUNTER DataHost into sync data
 *
 * @param host - The host
 * @param availableReleases - The releases of the platform
 *
 * @returns The data needed to sync a data host
 */
export const formatHost = (
  host: DataHost,
  availableReleases: DataHostReleaseSync[] = []
): DataHostSync => ({
  availableReleases,
  enabled: host.enabled,
  id: host.id,
  name: host.name,
  params: host.params,
  requiredAuth: host.requiredAuth,
  // Source URL will be resolved later
  sourceURL: '',
});
