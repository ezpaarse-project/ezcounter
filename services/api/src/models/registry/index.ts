import type { HarvestAuthOptions } from '@ezcounter/dto/harvest';
import { fetchReportList } from '@ezcounter/counter';
import { z } from '@ezcounter/dto';
import { DataHost } from '@ezcounter/dto/models/datahost';
import { DataHostRelease } from '@ezcounter/dto/models/datahost-release';
import { DataHostReport } from '@ezcounter/dto/models/datahost-report';
import { RegistryInfo } from '@ezcounter/dto/registry';

import { appConfig } from '~/lib/config';
import { appLogger } from '~/lib/logger';

import { RemoteModel } from '~/models/remote-model';

// oxlint-disable-next-line import/extensions
import { version as appVersion } from '~/../package.json';

import { mergeSupportedReports } from './methods';

const { registry: config } = appConfig.dataHost;
const logger = appLogger.child({ scope: 'registry' });

export class RegistryModel extends RemoteModel {
  constructor() {
    super({
      baseURL: config.baseURL,
      headers: {
        'X-API-Key': config.apiKey,
      },
    });
  }

  /**
   * Find info about registry
   *
   * @returns The info
   */
  async findInfo(): Promise<RegistryInfo> {
    try {
      const { content } = await this.$fetch<{
        content: { ezcRegistry: unknown };
      }>('/api/v1/');

      return RegistryInfo.parse(content.ezcRegistry);
    } catch (error) {
      logger.warn({
        err: error,
        msg: 'Unable to find info about registry',
      });
      throw error;
    }
  }

  /**
   * Find one Data Host in the registry
   *
   * @param dataHostId - ID of the host
   *
   * @returns The host
   */
  async findOneHost(dataHostId: string): Promise<DataHost> {
    try {
      const { content } = await this.$fetch<{ content: unknown }>(
        `/api/v1/datahosts/${dataHostId}`
      );

      return DataHost.parse(content);
    } catch (error) {
      logger.warn({
        dataHostId,
        err: error,
        msg: 'Unable to find host from registry',
      });
      throw error;
    }
  }

  /**
   * Find one Release of a Data Host in the registry
   *
   * @param dataHostId - ID of the host
   * @param releaseId - ID of the release
   *
   * @returns The release
   */
  async findOneRelease(
    dataHostId: string,
    releaseId: '5' | '5.1'
  ): Promise<DataHostRelease> {
    try {
      const { content } = await this.$fetch<{ content: unknown }>(
        `/api/v1/datahosts/${dataHostId}/available-releases/${releaseId}`
      );

      return DataHostRelease.parse(content);
    } catch (error) {
      logger.warn({
        dataHostId,
        err: error,
        msg: 'Unable to find release from registry',
        releaseId,
      });
      throw error;
    }
  }

  /**
   * Find one Report of a Data Host in the registry
   *
   * @param dataHostId - ID of the host
   * @param releaseId - ID of the release
   *
   * @returns The reports
   */
  async findAllReports(
    dataHostId: string,
    releaseId: '5' | '5.1'
  ): Promise<DataHostReport[]> {
    try {
      const { content } = await this.$fetch<{ content: unknown }>(
        `/api/v1/datahosts/${dataHostId}/available-releases/${releaseId}/available-reports`,
        { query: { size: 0 } }
      );

      return z.array(DataHostReport).parse(content);
    } catch (error) {
      logger.warn({
        dataHostId,
        err: error,
        msg: 'Unable to find reports from registry',
        releaseId,
      });

      return [];
    }
  }

  /**
   * Fetch reports supported by host from source and applies overrides from registry
   *
   * @param dataHost - Host
   * @param release - Release
   * @param auth - The auth to use to fetch remote
   *
   * @returns The list of supported reports
   */
  async fetchSupportedReports(
    dataHost: DataHost,
    release: DataHostRelease,
    auth: HarvestAuthOptions
  ): Promise<DataHostReport[]> {
    const createdAt = new Date();

    const remoteReports = await fetchReportList(release.releaseId, {
      auth,
      baseURL: release.baseURL,
      params: {
        ...dataHost.params,
        ...release.params,
      },
      userAgent: `Mozilla/5.0 (compatible; ezCOUNTER/api:${appVersion})`,
    });

    const registryReports = await this.findAllReports(
      dataHost.id,
      release.releaseId
    );

    const reports = mergeSupportedReports(
      remoteReports,
      registryReports,
      release.releaseId
    );

    // oxlint-disable-next-line no-map-spread
    return reports.map((report) => ({
      // Default values
      _appliedChanges: [],
      createdAt,
      params: {},
      updatedAt: new Date(),
      // Extracted values
      ...report,
      dataHostId: dataHost.id,
      releaseId: release.releaseId,
    }));
  }
}
