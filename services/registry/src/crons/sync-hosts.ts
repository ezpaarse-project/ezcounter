import { CronJob } from 'cron';

import { appConfig } from '~/lib/config';
import { appLogger } from '~/lib/logger';

import { SyncModel } from '~/models/sync';

const { source: config } = appConfig;

const logger = appLogger.child({
  cron: 'sync-hosts',
  scope: 'cron',
});

export const syncHostsCron = CronJob.from({
  cronTime: config.syncSchedule,
  onTick: async () => {
    logger.debug({ msg: 'Starting sync' });

    const sync = new SyncModel();

    try {
      const { job: promise } = await sync.start();
      // Wait until sync is complete
      const result = await promise;

      if (result.status === 'error') {
        logger.warn({
          err: result.error?.message,
          msg: 'Unable to sync data hosts',
          sourceUrl: result.sourceUrl,
          took: result.took,
        });
        return;
      }

      logger.info({
        msg: 'Synced data hosts',
        sourceUrl: result.sourceUrl,
        took: result.took,
      });
    } catch (error) {
      if (error instanceof Error) {
        switch (error.name) {
          case 'NoRemote':
            logger.warn({
              err: error.message,
              msg: 'Unable to sync data hosts, disabling cron',
            });
            await syncHostsCron.stop();
            break;

          default:
            logger.error({
              err: error.message,
              msg: 'Unable to sync data hosts',
            });
            break;
        }
      }
    }
  },
  runOnInit: false,
  start: false,
});
