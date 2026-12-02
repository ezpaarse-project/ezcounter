import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { StatusCodes } from 'http-status-codes';

import { z } from '@ezcounter/dto';
import { RouteResponseWithRegistry } from '@ezcounter/dto/registry';

import { appConfig } from '~/lib/config';

import { RegistryModel } from '~/models/registry';

// oxlint-disable-next-line import/extensions
import { version as appVersion } from '~/../package.json' with { type: 'json' };
import {
  buildResponse,
  describeErrors,
  describeSuccess,
} from '~/routes/v1/shared/responses';

// Routes of the module
const routes: FastifyPluginAsyncZod = async (fastify) => {
  fastify.route({
    handler: async (request, reply) => {
      const { publicURL } = appConfig.http;
      let url = URL.parse(
        publicURL?.at(-1) === '/' ? publicURL : `${publicURL}/`
      );

      // Cannot use config, trying to guess
      if (!url) {
        const path = request.url.replace(/\/api(?<version>\/v1)?\/$/iv, '/');
        url = new URL(`${request.protocol}://${request.host}${path}`);
      }

      let registryInfo = null;
      try {
        // Resolving proxy-fied URL
        const registryUrl = new URL('registry/', url);
        registryInfo = {
          ...(await new RegistryModel().findInfo()),
          baseURL: new URL('api/v1/', registryUrl).href,
          publicURL: registryUrl.href,
        };
      } catch {
        registryInfo = null;
      }

      return buildResponse(reply, {
        description: 'COUNTER Registry for ezCOUNTER',
        ezcRegistry: registryInfo ?? undefined,
        name: 'ezCOUNTER Registry',
        version: appVersion,
      });
    },
    method: 'GET',
    schema: {
      response: {
        ...describeErrors([StatusCodes.INTERNAL_SERVER_ERROR]),
        [StatusCodes.OK]: describeSuccess(
          z.object({
            ...RouteResponseWithRegistry.partial().shape,

            description: z.string(),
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
