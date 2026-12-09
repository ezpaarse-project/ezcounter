import { HttpResponse, http } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

import { EzCounterRemote } from '.';

describe('fetch data hosts', () => {
  const server = setupServer(
    // oxlint-disable-next-line typescript/no-explicit-any
    http.get('https://mocked-registry.localhost/api/v1/datahosts', () =>
      HttpResponse.json({
        content: [
          // Valid host
          {
            _appliedChanges: [],
            _availableReleaseIds: ['5', '5.1'],
            createdAt: new Date(),
            enabled: true,
            id: '1',
            name: 'Host 1',
            params: {},
            requiredAuth: {},
            sourceURL: null,
            updatedAt: null,
          },
          // Invalid host (hostId should be id)
          {
            _appliedChanges: [],
            _availableReleaseIds: ['5', '5.1'],
            createdAt: new Date(),
            enabled: true,
            hostId: '2',
            name: 'Host 2',
            params: {},
            requiredAuth: {},
            sourceURL: null,
            updatedAt: null,
          },
        ],
        meta: {
          count: 0,
        },
      })
    ),
    http.get(
      'https://mocked-registry.localhost/api/v1/datahosts/1/available-releases',
      () =>
        HttpResponse.json({
          content: [
            // Valid release
            {
              _appliedChanges: [],
              availableSince: null,
              baseURL: 'https://counter.localhost/r51',
              compliant: false,
              createdAt: new Date(),
              dataHostId: 'id',
              params: {},
              paramsSeparator: '|',
              periodFormat: 'yyyy-MM-dd',
              releaseId: '5.1',
              supported: false,
              updatedAt: null,
            },
            // Invalid release (release should be releaseId)
            {
              _appliedChanges: [],
              availableSince: null,
              baseURL: 'https://counter.localhost/',
              compliant: false,
              createdAt: new Date(),
              dataHostId: 'id',
              params: {},
              paramsSeparator: '|',
              periodFormat: 'yyyy-MM-dd',
              release: '5',
              supported: false,
              updatedAt: null,
            },
          ],
          meta: {
            count: 0,
          },
        })
    ),
    http.get(
      'https://mocked-registry.localhost/api/v1/datahosts/1/available-releases/5.1/available-reports',
      () =>
        HttpResponse.json({
          content: [
            // Valid report
            {
              _appliedChanges: [],
              createdAt: new Date(),
              dataHostId: 'id',
              firstMonthAvailable: null,
              lastMonthAvailable: null,
              params: {},
              releaseId: '5.1',
              reportId: 'tr',
              supported: true,
              updatedAt: null,
            },
            // Invalid report (id should be reportId)
            {
              _appliedChanges: [],
              createdAt: new Date(),
              dataHostId: 'id',
              firstMonthAvailable: null,
              id: 'pr',
              lastMonthAvailable: null,
              params: {},
              releaseId: '5.1',
              supported: true,
              updatedAt: null,
            },
          ],
          meta: {
            count: 0,
          },
        })
    ),
    http.get('https://error-registry.localhost/api/v1/datahosts', () =>
      HttpResponse.json({ message: 'Something went wrong' }, { status: 500 })
    ),
    http.get('https://network-registry.localhost/api/v1/datahosts', () =>
      HttpResponse.error()
    )
  );

  // Start server before all tests
  beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
  });

  // Reset handlers after each test for test isolation
  afterEach(() => {
    server.resetHandlers();
  });

  // Close server after all tests
  afterAll(() => {
    server.close();
  });

  it('should fetch data to sync hosts', async () => {
    expect.assertions(3);

    const remote = new EzCounterRemote({
      apiKey: '',
      baseURL: 'https://mocked-registry.localhost/api/',
      publicURL: 'https://mocked-registry.localhost/',
      retry: 0,
      retryDelay: 0,
      timeout: 0,
    });

    const hosts = await Array.fromAsync(remote.fetchHostSyncData());

    expect(hosts[0]).toHaveProperty('name', 'Host 1');
    expect(hosts[0].availableReleases[0]).toHaveProperty('releaseId', '5.1');
    expect(hosts[0].availableReleases[0].availableReports[0]).toHaveProperty(
      'reportId',
      'tr'
    );
  });

  it('should skip invalid hosts', async () => {
    expect.assertions(1);

    const remote = new EzCounterRemote({
      apiKey: '',
      baseURL: 'https://mocked-registry.localhost/api/',
      publicURL: 'https://mocked-registry.localhost/',
      retry: 0,
      retryDelay: 0,
      timeout: 0,
    });

    const hosts = await Array.fromAsync(remote.fetchHostSyncData());

    expect(hosts[1]).toBeUndefined();
  });

  it('should skip invalid services', async () => {
    expect.assertions(1);

    const remote = new EzCounterRemote({
      apiKey: '',
      baseURL: 'https://mocked-registry.localhost/api/',
      publicURL: 'https://mocked-registry.localhost/',
      retry: 0,
      retryDelay: 0,
      timeout: 0,
    });

    const hosts = await Array.fromAsync(remote.fetchHostSyncData());

    expect(hosts[0].availableReleases[1]).toBeUndefined();
  });

  it('should throw on error from remote', async () => {
    expect.hasAssertions();
    const remote = new EzCounterRemote({
      apiKey: '',
      baseURL: 'https://error-registry.localhost/api/',
      publicURL: 'https://error-registry.localhost/',
      retry: 0,
      retryDelay: 0,
      timeout: 0,
    });

    const promise = Array.fromAsync(remote.fetchHostSyncData());

    await expect(promise).rejects.toThrow('Internal Server Error');
  });

  it('should throw on error from client', async () => {
    expect.hasAssertions();
    const remote = new EzCounterRemote({
      apiKey: '',
      baseURL: 'https://network-registry.localhost/api/',
      publicURL: 'https://network-registry.localhost/',
      retry: 0,
      retryDelay: 0,
      timeout: 0,
    });

    const promise = Array.fromAsync(remote.fetchHostSyncData());

    await expect(promise).rejects.toThrow('Failed to fetch');
  });
});
