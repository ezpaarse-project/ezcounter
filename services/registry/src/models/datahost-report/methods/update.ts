import type { Prisma } from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import {
  type DataHostReportID,
  type DataHostReportRaw,
  type UpdateDataHostReport,
  queryDataHostReportRaw,
} from '../dto';

const logger = appLogger.child({ model: 'datahost-report', scope: 'models' });

/**
 * Update a report supported by a data host
 *
 * @param data - The report
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated report
 */
export async function updateDataHostReport(
  data: Partial<UpdateDataHostReport> & DataHostReportID,
  tx: Prisma.TransactionClient
): Promise<DataHostReportRaw> {
  const report = await tx.dataHostReport.update({
    ...queryDataHostReportRaw,
    data,
    where: {
      dataHostId_releaseId_reportId: {
        dataHostId: data.dataHostId,
        releaseId: data.releaseId,
        reportId: data.reportId,
      },
    },
  });

  logger.trace({
    action: 'updated',
    id: {
      dataHostId: report.dataHostId,
      releaseId: report.releaseId,
      reportId: report.reportId,
    },
    msg: 'Updated data host report',
  });

  return report;
}

/**
 * Mark a report as unsupported by the data host
 *
 * @param id - The report id
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated report
 */
export async function unsupportDataHostReport(
  id: DataHostReportID,
  tx: Prisma.TransactionClient
): Promise<DataHostReportRaw> {
  const report = await tx.dataHostReport.update({
    ...queryDataHostReportRaw,
    data: {
      supported: false,
    },
    where: {
      dataHostId_releaseId_reportId: {
        dataHostId: id.dataHostId,
        releaseId: id.releaseId,
        reportId: id.reportId,
      },
    },
  });

  logger.trace({
    action: 'updated',
    id,
    msg: 'Updated data host report, is now unsupported',
  });

  return report;
}
