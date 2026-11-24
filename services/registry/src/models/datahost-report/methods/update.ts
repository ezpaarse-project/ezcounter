import type { Prisma } from '@ezcounter/database';

import {
  type DataHostReportID,
  type DataHostReportRaw,
  type UpdateDataHostReport,
  queryDataHostReportRaw,
} from '../dto';

/**
 * Update a report supported by a data host
 *
 * @param data - The report
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated report
 */
export const updateDataHostReport = (
  data: Partial<UpdateDataHostReport> & DataHostReportID,
  tx: Prisma.TransactionClient
): Promise<DataHostReportRaw> =>
  tx.dataHostReport.update({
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

/**
 * Mark a report as unsupported by the data host
 *
 * @param id - The report id
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The updated report
 */
export const unsupportDataHostReport = (
  id: DataHostReportID,
  tx: Prisma.TransactionClient
): Promise<DataHostReportRaw> =>
  tx.dataHostReport.update({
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
