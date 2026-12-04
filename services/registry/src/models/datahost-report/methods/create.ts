import type { Prisma } from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import {
  type CreateDataHostReport,
  type CreateDataHostReportChange,
  type DataHostReportRaw,
  queryDataHostReportRaw,
} from '../dto';

const logger = appLogger.child({ model: 'datahost-report', scope: 'models' });

/**
 * Create report supported by data host
 *
 * @param data - The report
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The created report
 */
export async function createDataHostReport(
  data: CreateDataHostReport,
  tx: Prisma.TransactionClient
): Promise<DataHostReportRaw> {
  const report = await tx.dataHostReport.create({
    ...queryDataHostReportRaw,
    data,
  });

  logger.trace({
    action: 'created',
    id: {
      dataHostId: report.dataHostId,
      releaseId: report.releaseId,
      reportId: report.reportId,
    },
    msg: 'Created data host report',
  });

  return report;
}

/**
 * Create a change on a report supported by data host
 *
 * @param data - The change
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The created change
 */
export const createDataHostReportChange = (
  data: CreateDataHostReportChange,
  tx: Prisma.TransactionClient
): Promise<Prisma.DataHostReportChangeGetPayload<null>> =>
  tx.dataHostReportChange.create({
    data,
  });
