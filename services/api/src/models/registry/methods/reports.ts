import { format, isValid } from 'date-fns';

import type { SUSHIReportList } from '@ezcounter/counter/schemas/r5';
import type { ReportInformation } from '@ezcounter/counter/schemas/r51';
import type { DataHostReport } from '@ezcounter/dto/models/datahost-report';
import { PERIOD_FORMAT, getStandardReportIDs } from '@ezcounter/counter';

/**
 * Type for any report list from any COUNTER release
 */
type ReportListItem = SUSHIReportList | ReportInformation;

/**
 * Type for supported data coming from remote
 */
type RemoteSupportedReport = {
  reportId: string;
  firstMonthAvailable: string;
  lastMonthAvailable: string;
  supported: boolean;
};

/**
 * Shorthand to extract months available from data host's reports
 *
 * @param item - The report
 *
 * @returns The months available
 */
function extractMonthsAvailable(item: ReportListItem): {
  firstMonthAvailable: string;
  lastMonthAvailable: string;
} {
  let firstMonthAvailable = '';
  if (
    'First_Month_Available' in item &&
    typeof item.First_Month_Available === 'string'
  ) {
    const dateAvailable = new Date(item.First_Month_Available);
    if (isValid(dateAvailable)) {
      firstMonthAvailable = format(dateAvailable, PERIOD_FORMAT);
    }
  }

  let lastMonthAvailable = '';
  if (
    'Last_Month_Available' in item &&
    typeof item.Last_Month_Available === 'string'
  ) {
    const dateAvailable = new Date(item.Last_Month_Available);
    if (isValid(dateAvailable)) {
      lastMonthAvailable = format(dateAvailable, PERIOD_FORMAT);
    }
  }

  return {
    firstMonthAvailable,
    lastMonthAvailable,
  };
}

/**
 * Merge report list from data host with old values and standard reports
 *
 * @param reportList - The list of reports
 * @param overrides - The overrides saved
 * @param release - The COUNTER release used
 *
 * @returns List of supported (and unsupported) reports
 */
export function mergeSupportedReports(
  reportList: ReportListItem[],
  overrides: DataHostReport[],
  release: '5' | '5.1'
): (DataHostReport | RemoteSupportedReport)[] {
  // Using a map to deduplicate items
  const reports = new Map<string, RemoteSupportedReport>([
    // Mark standard reports as unsupported
    ...getStandardReportIDs(release).map(
      (reportId): [string, RemoteSupportedReport] => [
        reportId,
        {
          firstMonthAvailable: '',
          lastMonthAvailable: '',
          reportId,
          supported: false,
        },
      ]
    ),
    // Apply results from data host
    ...reportList
      .filter(({ Release }) => Release === release)
      .map((report): [string, RemoteSupportedReport] => {
        const reportId = report.Report_ID.toLowerCase();

        return [
          reportId,
          {
            reportId,
            supported: true,
            ...extractMonthsAvailable(report),
          },
        ];
      }),
  ]);
  // Apply overrides
  for (const report of overrides) {
    const previous = reports.get(report.reportId);
    reports.set(report.reportId, {
      ...report,
      firstMonthAvailable:
        report.firstMonthAvailable ?? previous?.firstMonthAvailable ?? '',
      lastMonthAvailable:
        report.lastMonthAvailable ?? previous?.lastMonthAvailable ?? '',
      supported: report.supported ?? previous?.supported ?? false,
    });
  }
  return [...reports.values()];
}
