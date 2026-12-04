import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { StatusCodes } from 'http-status-codes';

import { z } from '@ezcounter/dto';

import { SyncModel } from '~/models/sync';
import { SyncActivityModel } from '~/models/sync-activity';
import {
  SyncActivity,
  SyncActivityWithActions,
} from '~/models/sync-activity/dto';

import { HTTPError } from '~/routes/v1/shared/errors';
import { PaginationQuery } from '~/routes/v1/shared/query';
import {
  PaginationMeta,
  buildResponse,
  describeErrors,
  describeSuccess,
} from '~/routes/v1/shared/responses';

// Routes of the module
export const routes: FastifyPluginAsyncZod = async (fastify) => {
  fastify.route({
    handler: async (request, reply) => {
      const { count, order, page, sort } = request.query;

      const [hosts, total] = await SyncActivityModel.$transaction(
        (activities) =>
          Promise.all([
            activities.findAll({
              orderBy: { [sort || 'createdAt']: order },
              skip: count * (page - 1),
              take: count > 0 ? count : undefined,
            }),
            activities.countAll(null),
          ])
      );

      return buildResponse(reply, hosts, { count: hosts.length, page, total });
    },
    method: 'GET',
    schema: {
      querystring: z.object({
        ...PaginationQuery.shape,
      }),
      response: {
        ...describeErrors([StatusCodes.INTERNAL_SERVER_ERROR]),
        [StatusCodes.OK]: describeSuccess(
          z.array(SyncActivity),
          PaginationMeta
        ),
      },
      summary: 'Get sync activities',
      tags: ['sync'],
    },
    url: '/',
  });

  fastify.route({
    handler: async (request, reply) => {
      const active = await new SyncActivityModel().findActive();
      if (!active) {
        throw new HTTPError(
          StatusCodes.NOT_FOUND,
          'No active sync is in progress'
        );
      }
      return buildResponse(reply, active);
    },
    method: 'GET',
    schema: {
      response: {
        ...describeErrors([
          StatusCodes.INTERNAL_SERVER_ERROR,
          StatusCodes.NOT_FOUND,
        ]),
        [StatusCodes.OK]: describeSuccess(SyncActivityWithActions),
      },
      summary: 'Get active sync',
      tags: ['sync'],
    },
    url: '/_now',
  });

  fastify.route({
    handler: async (request, reply) => {
      try {
        const { sync } = await new SyncModel().start();

        return buildResponse(reply, sync);
      } catch (error) {
        if (error instanceof Error && error.name === 'SyncLock') {
          throw new HTTPError(StatusCodes.CONFLICT, error.message);
        }
        throw error;
      }
    },
    method: 'POST',
    schema: {
      response: {
        ...describeErrors([
          StatusCodes.INTERNAL_SERVER_ERROR,
          StatusCodes.CONFLICT,
        ]),
        [StatusCodes.OK]: describeSuccess(SyncActivity),
      },
      summary: 'Starts a new sync',
      tags: ['sync'],
    },
    url: '/_now',
  });
  // oxlint-enable promise/prefer-await-to-callbacks promise/prefer-await-to-then
};

// Router of the module (routes + sub-modules)
export const router: FastifyPluginAsyncZod = async (fastify) => {
  await fastify.registerModule('/:id', import('./_id'));

  await routes(fastify, {});
};
