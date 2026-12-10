import { describe, expect, it } from 'vitest';

import { z } from '@ezcounter/dto';

import type { ErrorResponse } from '~/routes/v1/shared/responses';
import { createTestServer } from '~/routes/v1/__tests__/http';
import { HTTPError } from '~/routes/v1/shared/errors';

const server = await createTestServer(async (fastify) => {
  fastify.route({
    handler: async () => ({ foo: 'bar' }),
    method: 'POST',
    schema: {
      body: z.object({
        foo: z.string(),
      }),
    },
    url: '/',
  });

  fastify.route({
    handler: async () => ({ pong: '' }),
    method: 'GET',
    schema: {
      response: {
        200: z.object({
          ping: z.string(),
        }),
      },
    },
    url: '/invalid-response',
  });

  fastify.route({
    handler: async () => {
      throw new HTTPError(401, 'Need to auth');
    },
    method: 'GET',
    url: '/private',
  });

  fastify.route({
    handler: async () => {
      throw new Error('Not implemented');
    },
    method: 'GET',
    url: '/not-implemented',
  });

  fastify.route({
    handler: async () => {
      // oxlint-disable-next-line no-throw-literal
      throw 'Not an error object';
    },
    method: 'GET',
    url: '/literal-error',
  });
});

describe('http server', () => {
  it("should return NOT_FOUND if route doesn't exists", async () => {
    expect.hasAssertions();

    const response = await server.inject({
      method: 'GET',
      url: '/not-found',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 404);
    expect(error).toHaveProperty('message', 'Route not found');
  });

  it('should return BAD_REQUEST if request is invalid', async () => {
    expect.hasAssertions();

    const response = await server.inject({
      method: 'POST',
      url: '/',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 400);
    expect(error).toHaveProperty('message', "Request doesn't match the schema");
    expect(error).toHaveProperty(
      'cause.issues.0.message',
      'Invalid input: expected object, received null'
    );
  });

  it('should return INTERNAL_SERVER_ERROR if response is invalid', async () => {
    expect.hasAssertions();

    const response = await server.inject({
      method: 'GET',
      url: '/invalid-response',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 500);
    expect(error).toHaveProperty(
      'message',
      "Response doesn't match the schema. Please contact the administrators"
    );
    expect(error).toHaveProperty(
      'cause.issues.0.message',
      'Invalid input: expected string, received undefined'
    );
  });

  it('should return UNAUTHORIZED if error with UNAUTHORIZED is thrown', async () => {
    expect.hasAssertions();

    const response = await server.inject({
      method: 'GET',
      url: '/private',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 401);
    expect(error).toHaveProperty('message', 'Need to auth');
  });

  it('should return INTERNAL_SERVER_ERROR if error is thrown', async () => {
    expect.hasAssertions();

    const response = await server.inject({
      method: 'GET',
      url: '/not-implemented',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 500);
    expect(error).toHaveProperty('message', 'Not implemented');
  });

  it('should return INTERNAL_SERVER_ERROR if literal error is thrown', async () => {
    expect.hasAssertions();

    const response = await server.inject({
      method: 'GET',
      url: '/literal-error',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 500);
    expect(error).toHaveProperty('message', 'Not an error object');
  });
});
