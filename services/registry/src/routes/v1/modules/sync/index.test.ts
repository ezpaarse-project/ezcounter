import { describe, expect, it, vi } from 'vitest';

import type {
  SyncActivity,
  SyncActivityWithActions,
} from '~/models/sync-activity/dto';
// oxlint-disable-next-line vitest/no-mocks-import - mocked SyncModel binds to a mockDeep instance
import { mockedSyncActivityModel } from '~/models/sync-activity/__mocks__';
// oxlint-disable-next-line vitest/no-mocks-import - mocked SyncModel binds to a mockDeep instance
import { mockedSyncModel } from '~/models/sync/__mocks__';

import type { ErrorResponse } from '~/routes/v1/shared/responses';
import {
  createTestServer,
  deserializeSuccessResponse,
} from '~/routes/v1/__tests__/http';

import { routes } from '.';

vi.mock(import('~/models/sync-activity'));
vi.mock(import('~/models/sync'));

const server = await createTestServer(async (fastify) => {
  await fastify.register(routes, { prefix: '/sync' });
});

describe('get /sync', () => {
  it('should return array of registered data hosts', async () => {
    expect.hasAssertions();

    vi.mocked(mockedSyncActivityModel.findAll).mockResolvedValueOnce([]);
    vi.mocked(mockedSyncActivityModel.countAll).mockResolvedValueOnce(0);

    const response = await server.inject({
      method: 'GET',
      query: {
        count: '25',
        page: '3',
        sort: 'id',
      },
      url: '/sync',
    });

    const { content } = deserializeSuccessResponse<SyncActivity[]>(response);

    expect(response).toHaveProperty('statusCode', 200);
    expect(mockedSyncActivityModel.findAll).toHaveBeenCalledExactlyOnceWith({
      orderBy: { id: 'asc' },
      skip: 50,
      take: 25,
    });
    expect(mockedSyncActivityModel.countAll).toHaveBeenCalledExactlyOnceWith(
      null
    );
    expect(content).toBeInstanceOf(Array);
  });
});

describe('get /sync/_now', () => {
  const activity: SyncActivityWithActions = {
    createdAt: new Date(),
    error: null,
    hostActions: [],
    id: 'sync-id',
    sourceUrl: '',
    startedAt: null,
    status: 'pending',
    took: null,
    updatedAt: null,
  };

  it('should return active sync', async () => {
    expect.assertions(3);

    vi.mocked(mockedSyncActivityModel.findActive).mockResolvedValueOnce(
      activity
    );

    const response = await server.inject({
      method: 'GET',
      url: '/sync/_now',
    });

    const { content } =
      deserializeSuccessResponse<SyncActivityWithActions>(response);

    expect(response).toHaveProperty('statusCode', 200);
    expect(mockedSyncActivityModel.findActive).toHaveBeenCalledOnce();
    expect(content).toMatchObject({
      ...activity,
      createdAt: activity.createdAt.toISOString(),
    });
  });

  it('should return NOT_FOUND if no active sync', async () => {
    expect.assertions(1);

    vi.mocked(mockedSyncActivityModel.findActive).mockResolvedValueOnce(null);

    const response = await server.inject({
      method: 'GET',
      url: '/sync/_now',
    });

    expect(response).toHaveProperty('statusCode', 404);
  });
});

describe('post /sync/_now', () => {
  const activity: SyncActivity = {
    createdAt: new Date(),
    error: null,
    id: 'sync-id',
    sourceUrl: '',
    startedAt: new Date(),
    status: 'done',
    took: 1,
    updatedAt: new Date(),
  };

  it('should start syncing', async () => {
    expect.assertions(3);

    vi.mocked(mockedSyncModel.start).mockResolvedValueOnce({
      job: Promise.resolve(activity),
      sync: activity,
    });

    const response = await server.inject({
      method: 'POST',
      url: '/sync/_now',
    });

    const { content } = deserializeSuccessResponse<SyncActivity>(response);

    expect(mockedSyncModel.start).toHaveBeenCalledOnce();
    expect(response).toHaveProperty('statusCode', 200);
    expect(content).toMatchObject({
      ...activity,
      createdAt: activity.createdAt.toISOString(),
      startedAt: activity.startedAt?.toISOString(),
      updatedAt: activity.updatedAt?.toISOString(),
    });
  });

  it('should return CONFLICT if already active sync', async () => {
    expect.assertions(2);

    const startError = new Error('Already syncing');
    startError.name = 'SyncLock';

    vi.mocked(mockedSyncModel.start).mockRejectedValueOnce(startError);

    const response = await server.inject({
      method: 'POST',
      url: '/sync/_now',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 409);
    expect(error).toHaveProperty('message', 'Already syncing');
  });

  it('should return INTERNAL_SERVER_ERROR if no remote', async () => {
    expect.assertions(2);

    const startError = new Error('No remote');
    startError.name = 'NoRemote';

    vi.mocked(mockedSyncModel.start).mockRejectedValueOnce(startError);

    const response = await server.inject({
      method: 'POST',
      url: '/sync/_now',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 500);
    expect(error).toHaveProperty('message', 'No remote');
  });
});
