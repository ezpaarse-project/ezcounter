import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { StatusCodes } from 'http-status-codes';

import { z } from '@ezcounter/dto';

import { HarvestJobModel } from '~/models/harvest';
import { HarvestJob } from '~/models/harvest/dto';

import { HTTPError } from '~/routes/v1/shared/errors';
import {
  buildResponse,
  describeErrors,
  describeSuccess,
} from '~/routes/v1/shared/responses';

/**
 * Validation for URL params common for this module (based on filepath)
 */
const RouterParams = z.object({
  id: z.string().min(1).describe('ID of the harvest job'),
});

// Routes of the module
export const routes: FastifyPluginAsyncZod = async (fastify) => {
  fastify.route({
    handler: async (request, reply) => {
      const { id } = request.params;

      const harvestJobs = new HarvestJobModel();

      const [job] = await harvestJobs.findManyById([id]);
      if (!job) {
        throw new HTTPError(
          StatusCodes.NOT_FOUND,
          `Harvest job ${id} not found`
        );
      }

      return buildResponse(reply, job);
    },
    method: 'GET',
    schema: {
      params: RouterParams,
      response: {
        ...describeErrors([
          StatusCodes.BAD_REQUEST,
          StatusCodes.NOT_FOUND,
          StatusCodes.INTERNAL_SERVER_ERROR,
        ]),
        [StatusCodes.OK]: describeSuccess(HarvestJob),
      },
      summary: 'Get specific harvest job',
      tags: ['harvest'],
    },
    url: '/',
  });
};

// Router of the module (routes + sub-modules)
export const router: FastifyPluginAsyncZod = async (fastify) => {
  await routes(fastify, {});
};
