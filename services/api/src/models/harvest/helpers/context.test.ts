import { describe, expect, it, vi } from 'vitest';

import type { DataHost } from '@ezcounter/dto/models/datahost';
import type { DataHostRelease } from '@ezcounter/dto/models/datahost-release';
import type { HarvestRequestContent } from '@ezcounter/dto/queues';

// oxlint-disable-next-line vitest/no-mocks-import - mocked RegistryModel binds to a mockDeep instance
import { mockedRegistryModel } from '../../registry/__mocks__';
import { resolveContextPerHostname } from './context';

vi.mock(import('~/models/registry'));

describe('resolve context of Harvest Request', () => {
  // oxlint-disable-next-line consistent-function-scoping
  const getRequest = (): HarvestRequestContent => ({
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
  });

  // oxlint-disable-next-line consistent-function-scoping
  const getDataHost = (): DataHost => ({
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
  });

  // oxlint-disable-next-line consistent-function-scoping
  const getRelease = (): DataHostRelease => ({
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
  });

  it('should get data host with supported data', async () => {
    expect.assertions(2);

    const request = getRequest();
    const dataHost = getDataHost();
    const release = getRelease();

    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce(dataHost);
    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce(
      release
    );

    await resolveContextPerHostname([request]);

    expect(mockedRegistryModel.findOneHost).toHaveBeenCalledExactlyOnceWith(
      'my-counter-datahost'
    );
    expect(mockedRegistryModel.findOneRelease).toHaveBeenCalledExactlyOnceWith(
      'my-counter-datahost',
      '5.1'
    );
  });

  it('should skip if host is unknown', async () => {
    expect.assertions(1);

    const request = getRequest();

    vi.mocked(mockedRegistryModel.findOneHost).mockRejectedValueOnce(
      new Error('Data host not found')
    );

    const result = await resolveContextPerHostname([request]);

    expect(result.size).toBe(0);
  });

  it('should skip if host is disabled', async () => {
    expect.assertions(1);

    const request = getRequest();
    const dataHost = getDataHost();

    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce(dataHost);
    vi.mocked(mockedRegistryModel.findOneRelease).mockRejectedValueOnce(
      new Error('Release not found')
    );

    const result = await resolveContextPerHostname([request]);

    expect(result.size).toBe(0);
  });

  it('should skip if release is unknown', async () => {
    expect.assertions(1);

    const request = getRequest();
    const dataHost = getDataHost();
    dataHost.enabled = false;
    const release = getRelease();

    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce(dataHost);
    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce(
      release
    );

    const result = await resolveContextPerHostname([request]);

    expect(result.size).toBe(0);
  });

  it('should group requests by hostname', async () => {
    expect.assertions(4);

    const request1 = getRequest();
    request1.download.dataHost.id = 'my-counter-datahost1';
    const request2 = getRequest();
    request2.download.dataHost.id = 'my-counter-datahost2';
    const request3 = getRequest();
    request3.download.dataHost.id = 'my-counter-datahost3';

    const host1 = getDataHost();
    host1.id = 'my-counter-datahost1';
    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce(host1);
    const host2 = getDataHost();
    host2.id = 'my-counter-datahost2';
    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce(host2);
    const host3 = getDataHost();
    host3.id = 'my-counter-datahost3';
    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce(host3);

    const rel1 = getRelease();
    rel1.dataHostId = host1.id;
    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce(rel1);
    const rel2 = getRelease();
    rel2.dataHostId = host2.id;
    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce(rel2);
    const rel3 = getRelease();
    rel3.dataHostId = host3.id;
    rel3.baseURL = 'https://my-other.datahost.com/r51';
    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce(rel3);

    const result = await resolveContextPerHostname([
      request1,
      request2,
      request3,
    ]);

    expect(result.size).toBe(2);

    expect(result.get('my-counter.datahost.com')).toHaveLength(2);
    expect(result.get('my-counter.datahost.com')).toHaveProperty(
      '0.content',
      request1
    );

    expect(result.get('my-other.datahost.com')).toHaveProperty(
      '0.dataHost',
      host3
    );
  });
});
