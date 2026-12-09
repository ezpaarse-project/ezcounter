import { describe, expect, it, vi } from 'vitest';

import type { DataHost } from '@ezcounter/dto/models/datahost';
import type { DataHostRelease } from '@ezcounter/dto/models/datahost-release';
import type { DataHostReport } from '@ezcounter/dto/models/datahost-report';
import type { HarvestRequestContent } from '@ezcounter/dto/queues';

import { limitReportOptionsWithSupported } from '~/models/harvest/helpers/limits';
// oxlint-disable-next-line vitest/no-mocks-import
import { mockedRegistryModel } from '~/models/registry/__mocks__';

import { resolveContextPerHostname } from '../helpers/context';
import { prepareHarvestJobsFromHarvestRequest } from './request';

vi.mock(import('~/models/registry'));
vi.mock(import('../helpers/context'));
vi.mock(import('~/models/harvest/helpers/limits'));

describe('prepare harvest jobs per request', () => {
  // oxlint-disable-next-line consistent-function-scoping
  const getContext = (): {
    content: HarvestRequestContent;
    dataHost: DataHost;
    release: DataHostRelease;
  } => ({
    content: {
      download: {
        dataHost: {
          auth: { customer_id: 'foobar' },
          id: 'my-counter-datahost',
        },

        release: '5.1',
        reports: [
          {
            id: 'ir',
            period: { end: '2025-12', start: '2025-01' },
          },
        ],
      },
      insert: {
        index: 'z-example-counter51',
      },
    },
    dataHost: {
      _appliedChanges: [],
      _availableReleaseIds: ['5.1'],
      createdAt: new Date(),
      enabled: true,
      id: 'my-counter-datahost',
      name: 'COUNTER Data Host',
      params: {},
      requiredAuth: {},
      sourceURL: null,
      updatedAt: null,
    },
    release: {
      _appliedChanges: [],
      availableSince: null,
      baseURL: 'https://my-counter.datahost.com/r51',
      compliant: true,
      createdAt: new Date(),
      dataHostId: 'my-counter-datahost',
      params: {},
      paramsSeparator: '|',
      periodFormat: 'yyyy-MM-dd',
      releaseId: '5.1',
      supported: true,
      updatedAt: null,
    },
  });

  // oxlint-disable-next-line consistent-function-scoping
  const getReport = (): DataHostReport => ({
    _appliedChanges: [],
    createdAt: new Date(),
    dataHostId: '',
    firstMonthAvailable: null,
    lastMonthAvailable: null,
    params: {},
    releaseId: '5.1',
    reportId: 'ir',
    supported: true,
    updatedAt: null,
  });

  it('should return array of jobs', async () => {
    expect.assertions(1);

    const context = getContext();

    vi.mocked(limitReportOptionsWithSupported).mockImplementationOnce(
      (input) => input
    );
    vi.mocked(resolveContextPerHostname).mockResolvedValueOnce(
      new Map([['my-counter-datahost', [context]]])
    );
    vi.mocked(mockedRegistryModel.fetchSupportedReports).mockResolvedValueOnce(
      []
    );

    const promise = prepareHarvestJobsFromHarvestRequest([context.content]);

    await expect(promise).resolves.toBeInstanceOf(Array);
  });

  it('should fetch supported reports', async () => {
    expect.assertions(1);

    const context = getContext();

    vi.mocked(limitReportOptionsWithSupported).mockImplementationOnce(
      (input) => input
    );
    vi.mocked(resolveContextPerHostname).mockResolvedValueOnce(
      new Map([['my-counter-datahost', [context]]])
    );
    vi.mocked(mockedRegistryModel.fetchSupportedReports).mockResolvedValueOnce(
      []
    );

    await prepareHarvestJobsFromHarvestRequest([context.content]);

    expect(mockedRegistryModel.fetchSupportedReports).toHaveBeenCalledOnce();
  });

  it('should merge params', async () => {
    expect.assertions(5);

    const context = getContext();
    context.content.download.reports[0].params = {
      param0: 'from request',
      platform: 'test',
    };

    const report = getReport();
    report.params = {
      param0: 'from report',
      param1: 'from report',
    };

    context.release.params = {
      param0: 'from release',
      param1: 'from release',
      param2: 'from release',
    };

    context.dataHost.params = {
      param0: 'from host',
      param1: 'from host',
      param2: 'from host',
      param3: 'from host',
    };

    vi.mocked(limitReportOptionsWithSupported).mockImplementationOnce(
      (input) => input
    );
    vi.mocked(resolveContextPerHostname).mockResolvedValueOnce(
      new Map([['my-counter-datahost', [context]]])
    );
    vi.mocked(mockedRegistryModel.fetchSupportedReports).mockResolvedValueOnce([
      report,
    ]);

    const result = await prepareHarvestJobsFromHarvestRequest([
      context.content,
    ]);

    expect(result).toHaveProperty('0.download.report.params.platform', 'test');
    // Check overrides
    expect(result).toHaveProperty(
      '0.download.report.params.param0',
      'from request'
    );
    expect(result).toHaveProperty(
      '0.download.report.params.param1',
      'from report'
    );
    expect(result).toHaveProperty(
      '0.download.report.params.param2',
      'from release'
    );
    expect(result).toHaveProperty(
      '0.download.report.params.param3',
      'from host'
    );
  });

  it('should give ID to jobs', async () => {
    expect.assertions(1);

    const context = getContext();
    const report = getReport();

    vi.mocked(limitReportOptionsWithSupported).mockImplementationOnce(
      (input) => input
    );
    vi.mocked(resolveContextPerHostname).mockResolvedValueOnce(
      new Map([['my-counter-datahost', [context]]])
    );
    vi.mocked(mockedRegistryModel.fetchSupportedReports).mockResolvedValueOnce([
      report,
    ]);

    const promise = prepareHarvestJobsFromHarvestRequest([context.content]);

    await expect(promise).resolves.toHaveProperty('0.id');
  });

  it('should skip invalid hosts', async () => {
    expect.assertions(1);

    const context = getContext();

    vi.mocked(resolveContextPerHostname).mockResolvedValueOnce(
      new Map([[undefined, [context]]])
    );

    const promise = prepareHarvestJobsFromHarvestRequest([context.content]);

    await expect(promise).resolves.toHaveLength(0);
  });

  it('should split periods', async () => {
    expect.assertions(1);

    const context = getContext();
    context.content.download.reports[0].splitPeriodBy = 6;

    const report = getReport();

    vi.mocked(limitReportOptionsWithSupported).mockImplementationOnce(
      (input) => input
    );
    vi.mocked(resolveContextPerHostname).mockResolvedValueOnce(
      new Map([['my-counter-datahost', [context]]])
    );
    vi.mocked(mockedRegistryModel.fetchSupportedReports).mockResolvedValueOnce([
      report,
    ]);

    const promise = prepareHarvestJobsFromHarvestRequest([context.content]);

    await expect(promise).resolves.toHaveLength(2);
  });

  it('should limit reports', async () => {
    expect.assertions(1);

    const context = getContext();
    context.content.download.reports[0].splitPeriodBy = 6;

    const report = getReport();

    vi.mocked(limitReportOptionsWithSupported).mockImplementationOnce(
      (input) => input
    );
    vi.mocked(resolveContextPerHostname).mockResolvedValueOnce(
      new Map([['my-counter-datahost', [context]]])
    );
    vi.mocked(mockedRegistryModel.fetchSupportedReports).mockResolvedValueOnce([
      report,
    ]);

    await prepareHarvestJobsFromHarvestRequest([context.content]);

    expect(limitReportOptionsWithSupported).toHaveBeenCalledOnce();
  });
});
