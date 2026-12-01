import { type $Fetch, ofetch } from 'ofetch';

import { appLogger } from '~/lib/logger';

import type { DataHostSync } from '~/models/sync/dto';
import { DataHostRelease } from '~/models/datahost-release/dto';
import { DataHostReport } from '~/models/datahost-report/dto';
import { DataHost } from '~/models/datahost/dto';

import type {
  PaginationMeta as PaginationMetaV1,
  SuccessResponse as SuccessResponseV1,
} from '~/routes/v1/shared/responses';
// oxlint-disable-next-line import/extensions
import {
  homepage as appHomepage,
  version as appVersion,
} from '~/../package.json' with { type: 'json' };

import type { ISyncRemote } from '../types';
import { formatHost, formatRelease, formatReport } from './format';

const logger = appLogger.child({ scope: 'ezcounter-registry' });

type EzCounterRemoteConfig = {
  baseURL: string;
  publicURL: string;
  apiKey: string;
  timeout: number;
  retry: number;
  retryDelay: number;
};

/**
 * Wrapper around ezCOUNTER API to sync data hosts
 */
export class EzCounterRemote implements ISyncRemote {
  private $fetch: $Fetch;

  public publicURL: URL;

  constructor(config: EzCounterRemoteConfig) {
    this.publicURL = new URL(config.publicURL);

    this.$fetch = ofetch.create({
      baseURL: config.baseURL,
      headers: {
        'User-Agent': `Mozilla/5.0 (compatible; ezCOUNTER/registry:${appVersion}; +${appHomepage})`,
        'X-API-Key': config.apiKey,
      },
      method: 'GET',
      retry: config.retry,
      retryDelay: config.retryDelay,
      timeout: config.timeout,
    });
  }

  /**
   * Wrapper around $fetch to scroll through pagination
   *
   * @param route - The route to fetch
   *
   * @yields An item of the paginated response
   */
  private async *fetchV1WithScroll(route: string): AsyncGenerator<unknown> {
    let page = 1;
    const count = 100;

    while (true) {
      // oxlint-disable-next-line no-await-in-loop
      const data = await this.$fetch<
        SuccessResponseV1<unknown[], PaginationMetaV1>
      >(route, {
        query: {
          count,
          page,
        },
      });

      yield* data.content;

      if (data.meta.count < count) {
        break;
      }

      page += 1;
    }
  }

  /**
   * Fetch all registry data hosts
   *
   * @yields A parsed platform
   */
  private async *fetchAllHosts(): AsyncGenerator<DataHost> {
    let index = 0;

    for await (const item of this.fetchV1WithScroll('/v1/datahosts')) {
      const { data, error } = DataHost.safeParse(item);
      if (!data) {
        logger.warn({
          err: error,
          msg: 'Unable to parse host from ezCOUNTER registry',
          platformIndex: index,
        });
        // oxlint-disable-next-line no-continue
        continue;
      }

      yield data;
      index += 1;
    }
  }

  /**
   * Fetch all registry releases for a data host
   *
   * @param dataHostId - ID of the host
   *
   * @yields A parsed platform
   */
  private async *fetchAllReleasesOfHost(
    dataHostId: string
  ): AsyncGenerator<DataHostRelease> {
    let index = 0;

    for await (const item of this.fetchV1WithScroll(
      `/v1/datahosts/${dataHostId}/available-releases`
    )) {
      const { data, error } = DataHostRelease.safeParse(item);
      if (!data) {
        logger.warn({
          err: error,
          msg: 'Unable to parse release from ezCOUNTER registry',
          platformIndex: index,
        });
        // oxlint-disable-next-line no-continue
        continue;
      }

      yield data;
      index += 1;
    }
  }

  /**
   * Fetch all registry reports for a data host
   *
   * @param dataHostId - ID of the host
   * @param releaseId - ID of the release
   *
   * @yields A parsed platform
   */
  private async *fetchAllReportsOfHost(
    dataHostId: string,
    releaseId: '5' | '5.1'
  ): AsyncGenerator<DataHostReport> {
    let index = 0;

    for await (const item of this.fetchV1WithScroll(
      `/v1/datahosts/${dataHostId}/available-releases/${releaseId}/available-reports`
    )) {
      const { data, error } = DataHostReport.safeParse(item);
      if (!data) {
        logger.warn({
          err: error,
          msg: 'Unable to parse report from ezCOUNTER registry',
          platformIndex: index,
        });
        // oxlint-disable-next-line no-continue
        continue;
      }

      yield data;
      index += 1;
    }
  }

  async *fetchHostSyncData(): AsyncGenerator<DataHostSync> {
    for await (const host of this.fetchAllHosts()) {
      const releases = await Array.fromAsync(
        this.fetchAllReleasesOfHost(host.id)
      );

      const availableReleases = await Promise.all(
        releases.map(async (release) => {
          const reports = await Array.fromAsync(
            this.fetchAllReportsOfHost(host.id, release.releaseId)
          );

          const availableReports = reports.map((report) =>
            formatReport(report)
          );

          return formatRelease(release, availableReports);
        })
      );

      yield {
        ...formatHost(host, availableReleases),
        sourceURL: new URL(`/#/datahosts/${host.id}`, this.publicURL).href,
      };
    }
  }
}
