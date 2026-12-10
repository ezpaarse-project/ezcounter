import { describe, expect, it, vi } from 'vitest';

import type { DataHost } from '~/models/datahost/dto';
import type { SyncActivityWithActions } from '~/models/sync-activity/dto';
// oxlint-disable-next-line vitest/no-mocks-import - mocked SyncModel binds to a mockDeep instance
import { mockedSyncActivityModel } from '~/models/sync-activity/__mocks__';

import type { ErrorResponse } from '~/routes/v1/shared/responses';
import {
  createTestServer,
  deserializeSuccessResponse,
} from '~/routes/v1/__tests__/http';

import { routes } from '.';

vi.mock(import('~/models/sync-activity'));

const server = await createTestServer(async (fastify) => {
  await fastify.register(routes, { prefix: '/sync/:id' });
});

describe('get /sync/:id', () => {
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

  it('should return activity', async () => {
    expect.assertions(2);

    vi.mocked(mockedSyncActivityModel.findOne).mockResolvedValueOnce(activity);

    const response = await server.inject({
      method: 'GET',
      url: '/sync/id',
    });

    const { content } = deserializeSuccessResponse<DataHost>(response);

    expect(response).toHaveProperty('statusCode', 200);
    expect(content).toMatchObject({
      ...activity,
      createdAt: activity.createdAt.toISOString(),
    });
  });

  it('should return NOT_FOUND if activity does not exist', async () => {
    expect.assertions(2);

    vi.mocked(mockedSyncActivityModel.findOne).mockRejectedValueOnce(
      new Error('Not found')
    );

    const response = await server.inject({
      method: 'GET',
      url: '/sync/id',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 500);
    expect(error).toHaveProperty('message', 'Not found');
  });
});
