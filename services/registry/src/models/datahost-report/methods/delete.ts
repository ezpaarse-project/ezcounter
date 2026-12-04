import type { Prisma } from '@ezcounter/database';

import { appLogger } from '~/lib/logger';

import type { DataHostReportID } from '../dto';
import { doesDataHostReportExists } from './read';

const logger = appLogger.child({ model: 'datahost-report', scope: 'models' });

/**
 * Delete registered release supported by data host
 *
 * @param id - The id of the host
 * @param client - The DB client (can be a transaction)
 *
 * @returns If release support was removed
 */
export const deleteDataHostReport = (
  id: DataHostReportID,
  client: Prisma.TransactionClient
): Promise<boolean> =>
  client.$transaction(async (tx) => {
    if (!(await doesDataHostReportExists(id, tx))) {
      return false;
    }

    await tx.dataHostReport.delete({
      where: {
        dataHostId_releaseId_reportId: {
          dataHostId: id.dataHostId,
          releaseId: id.releaseId,
          reportId: id.reportId,
        },
      },
    });

    logger.trace({
      action: 'deleted',
      id,
      msg: 'Deleted data host report',
    });

    return true;
  });
