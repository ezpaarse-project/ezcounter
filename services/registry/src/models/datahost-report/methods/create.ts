import type { Prisma } from '@ezcounter/database';

import {
  type CreateDataHostReport,
  type CreateDataHostReportChange,
  type DataHostReportRaw,
  queryDataHostReportRaw,
} from '../dto';

/**
 * Create report supported by data host
 *
 * @param data - The report
 * @param tx - The DB client (can be a transaction)
 *
 * @returns The created report
 */
export const createDataHostReport = (
  data: CreateDataHostReport,
  tx: Prisma.TransactionClient
): Promise<DataHostReportRaw> =>
  tx.dataHostReport.create({
    ...queryDataHostReportRaw,
    data,
  });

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
