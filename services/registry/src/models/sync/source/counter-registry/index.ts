import { chainUnchecked as chain } from 'stream-chain';

import { appLogger } from '~/lib/logger';
import { jsonStreamArray } from '~/lib/stream/json';

import type { DataHostSync } from '~/models/sync/dto';
import { RemoteModel } from '~/models/remote-model';

import type { ISyncRemote } from '../types';
import { CounterPlatform, CounterService } from './dto';
import {
  formatPlatformToHost,
  formatReport,
  formatServiceToRelease,
} from './format';

const logger = appLogger.child({ scope: 'counter-registry' });

type CounterRegistryRemoteConfig = {
  baseURL: string;
  timeout: number;
  retry: number;
  retryDelay: number;
};

/**
 * Wrapper around ezCOUNTER API to sync data hosts
 */
export class CounterRegistryRemote extends RemoteModel implements ISyncRemote {
  public publicURL: URL;

  private timeout: number;

  constructor(config: CounterRegistryRemoteConfig) {
    const publicURL = new URL(config.baseURL);

    super({
      baseURL: new URL('/api', publicURL).href,
      retry: config.retry,
      retryDelay: config.retryDelay,
      timeout: config.timeout,
    });

    this.publicURL = publicURL;
    this.timeout = config.timeout;
  }

  /**
   * Fetch all COUNTER Registry "platform"
   *
   * @yields A parsed platform
   */
  private async *fetchAllPlatforms(): AsyncGenerator<CounterPlatform> {
    let haveData = false;
    const controller = new AbortController();
    // Manual timeout to avoid issues with ofetch cancelling while we're processing data
    AbortSignal.timeout(this.timeout).addEventListener('abort', () => {
      if (!haveData) {
        controller.abort('Cannot get data from remote in timeout');
      }
    });

    try {
      const response = await this.$fetch('/v1/platform', {
        query: { format: 'json' },
        responseType: 'stream',
        signal: controller.signal,
        timeout: 0,
      });

      const stream = chain([response, jsonStreamArray.withParser()]);

      for await (const { key: index, value: item } of stream) {
        // Host sent data, prevent timeout
        haveData = true;

        const { data, error } = CounterPlatform.safeParse(item);
        if (!data) {
          logger.warn({
            err: error,
            msg: 'Unable to parse platform from official registry',
            platformIndex: index,
          });
          // oxlint-disable-next-line no-continue
          continue;
        }

        yield data;
      }
    } catch (error) {
      logger.error({
        err: error,
        msg: 'Unable to get platforms from official registry',
      });

      throw error;
    }
  }

  /**
   * Fetch a COUNTER Registry "sushi-service"
   *
   * @param url The URL to the service
   *
   * @returns The parsed service
   */
  private async fetchService(url: string): Promise<CounterService | null> {
    try {
      const item = await this.$fetch(url);

      const { data, error } = CounterService.safeParse(item);
      if (!data) {
        logger.warn({
          err: error,
          msg: 'Unable to parse service from official registry',
          url,
        });
        return null;
      }

      return data;
    } catch (error) {
      logger.error({
        err: error,
        msg: 'Unable to get service from official registry',
        url,
      });

      throw error;
    }
  }

  /**
   * Fetch all hosts from remote
   *
   * @yields Data to sync host (includes releases and reports)
   */
  async *fetchHostSyncData(): AsyncGenerator<DataHostSync> {
    for await (const platform of this.fetchAllPlatforms()) {
      const reports = platform.reports
        .map((report) => formatReport(report, platform.id))
        // oxlint-disable-next-line no-implicit-coercion
        .filter((report) => !!report);

      const releases = await Promise.all(
        platform.sushi_services.map(async (link) => {
          const service = await this.fetchService(link.url);
          if (!service) {
            return null;
          }

          return formatServiceToRelease(
            service,
            platform,
            reports.filter(
              ({ releaseId: release }) => release === link.counter_release
            )
          );
        })
      );

      yield {
        ...formatPlatformToHost(
          platform,
          // oxlint-disable-next-line no-implicit-coercion - Type guard
          releases.filter((release) => !!release)
        ),
        sourceURL: new URL(`/platform/${platform.id}`, this.publicURL).href,
      };
    }
  }
}
