import { randomUUID } from 'node:crypto';
import { setTimeout } from 'node:timers/promises';

import type {
  HarvestHooks,
  HarvestReportOptions,
} from '@ezcounter/dto/harvest';
import type { DataHostReport } from '@ezcounter/dto/models/datahost-report';
import type {
  HarvestJobData,
  HarvestRequestContent,
  HarvestRequestData,
} from '@ezcounter/dto/queues';

import { limitReportOptionsWithSupported } from '~/models/harvest/limits';
import { splitPeriodByMonths } from '~/models/harvest/period';
import { RegistryModel } from '~/models/registry';

import {
  type HarvestRequestContext,
  resolveRequestContextPerHostname,
} from './context';

/**
 * Transform a HarvestRequest into a HarvestJob ready to be sent to harvesters
 *
 * @param request - The HarvestRequest
 * @param request.download - The download options of the request
 * @param request.download.reports - The reports to harvest
 * @param request.download.dataHost - The data host options of the request
 * @param request.download.dataHost.id - The ID of data host
 * @param reportOptions - The report options
 * @param requestOptions - The options to fetch remote
 *
 * @returns The job
 */
const createJobFromRequest = (
  {
    download: {
      reports: __,
      dataHost: { id: cacheKey, ...dataHostOpts },
      ...downloadOpts
    },
    ...request
  }: HarvestRequestContent,
  reportOptions: HarvestReportOptions,
  requestOptions: {
    baseURL: string;
    params: Record<string, string | boolean | string[]>;
    paramsSeparator: string;
    periodFormat: string;
  }
): HarvestJobData & { hooks?: HarvestHooks } => ({
  ...request,
  download: {
    ...downloadOpts,
    cacheKey,
    dataHost: {
      ...dataHostOpts,
      baseURL: requestOptions.baseURL,
      paramsSeparator: requestOptions.paramsSeparator,
      periodFormat: requestOptions.periodFormat,
    },
    report: {
      ...reportOptions,
      params: {
        ...requestOptions.params,
        ...reportOptions.params,
      },
    },
  },
  id: randomUUID(),
});

/**
 * Transform a HarvestRequest into HarvestJobData ready to be queued
 *
 * @param ctx - The request context
 * @param ctx.content - The content of the request
 * @param ctx.dataHost - The Host related to request
 * @param ctx.release - The Release related to request
 * @param reports - Reports supported by Release
 *
 * @returns The jobs matching request
 */
const prepareHarvestJobsFromHarvestRequestContent = (
  { content, dataHost, release }: HarvestRequestContext,
  reports: DataHostReport[]
): (HarvestJobData & { hooks?: HarvestHooks })[] =>
  content.download.reports.flatMap(({ splitPeriodBy, ...reportOpts }) => {
    const reportData = reports.find(
      ({ reportId }) => reportId === reportOpts.id
    );

    const report = limitReportOptionsWithSupported(reportOpts, reportData);

    // If report is not supported -> Skip report
    if (!report) {
      return [];
    }

    const parts = splitPeriodByMonths(report.period, splitPeriodBy ?? 0);
    return parts.map((period) =>
      createJobFromRequest(
        content,
        { ...report, period },
        {
          baseURL: release.baseURL || '',
          params: {
            ...dataHost.params,
            ...release.params,
            ...reportData?.params,
          },
          paramsSeparator: release?.paramsSeparator,
          periodFormat: release?.periodFormat,
        }
      )
    );
  });

/**
 * Transform many HarvestRequests into HarvestJobData ready to be queued
 *
 * @param request - The harvest request
 * @param fetchDelay - The delay between each fetch of the report list
 * @param tx - The DB transaction
 *
 * @returns The jobs matching requests
 */
export async function prepareHarvestJobsFromHarvestRequest(
  request: HarvestRequestData,
  fetchDelay = 0
): Promise<(HarvestJobData & { hooks?: HarvestHooks })[]> {
  const registry = new RegistryModel();

  const contextsPerHostname = await resolveRequestContextPerHostname(request);

  const jobsPerHostname = await Promise.all(
    [...contextsPerHostname].flatMap(async ([hostname, contexts]) => {
      const jobs: HarvestJobData[] = [];
      if (!hostname) {
        return jobs;
      }

      // We want to fetch report list one at the time per data host
      for (const ctx of contexts) {
        // oxlint-disable-next-line no-await-in-loop
        const reports = await registry.fetchSupportedReports(
          ctx.dataHost,
          ctx.release,
          ctx.content.download.dataHost.auth
        );

        if (fetchDelay > 0) {
          // oxlint-disable-next-line no-await-in-loop
          await setTimeout(fetchDelay);
        }

        jobs.push(
          // oxlint-disable-next-line no-await-in-loop
          ...prepareHarvestJobsFromHarvestRequestContent(ctx, reports)
        );
      }

      return jobs;
    })
  );

  return jobsPerHostname.flat();
}
