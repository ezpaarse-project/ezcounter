import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { StatusCodes } from 'http-status-codes';

import { z } from '@ezcounter/dto';

// oxlint-disable-next-line import/extensions
import { version as appVersion } from '~/../package.json' with { type: 'json' };
import {
  buildResponse,
  describeErrors,
  describeSuccess,
} from '~/routes/v1/shared/responses';

const RegistryResponse = z.object({
  hosts: z.number(),
  version: z.string(),
});

// Routes of the module
const routes: FastifyPluginAsyncZod = async (fastify) => {
  fastify.route({
    handler: async (request, reply) =>
      buildResponse(reply, {
        description: 'COUNTER Harvest service for ezMESURE',
        ezcRegistry: {
          basePath: new URL('registry', request.host),
          // TODO: do the request
          hosts: 0,
          version: '0.1.0',
        },
        name: 'ezCOUNTER API',
        version: appVersion,
      }),
    method: 'GET',
    schema: {
      response: {
        ...describeErrors([StatusCodes.INTERNAL_SERVER_ERROR]),
        [StatusCodes.OK]: describeSuccess(
          z.object({
            description: z.string(),
            ezcRegistry: RegistryResponse,
            name: z.string(),
            version: z.string(),
          })
        ),
      },
      summary: 'API root',
    },
    url: '/',
  });
};

// Router of the module (routes + sub-modules)
export const router: FastifyPluginAsyncZod = async (fastify) => {
  await routes(fastify, {});
};
