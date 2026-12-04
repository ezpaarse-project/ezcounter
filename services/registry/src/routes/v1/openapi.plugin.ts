import type { FastifyPluginAsync } from 'fastify';
import swagger, { type FastifyDynamicSwaggerOptions } from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import fp from 'fastify-plugin';

// oxlint-disable-next-line import/extensions
import { version } from '../../../package.json' with { type: 'json' };

type PluginOptions = {
  transform?: FastifyDynamicSwaggerOptions['transform'];
  transformObject?: FastifyDynamicSwaggerOptions['transformObject'];
};

const OPENAPI_INFOS = {
  contact: {
    email: 'ezpaarse@couperin.org',
    name: 'ezTEAM',
    url: 'https://github.com/ezpaarse-project',
  },
  description: 'COUNTER registry service',
  license: {
    name: 'CeCILL',
    url: 'https://github.com/ezpaarse-project/ezcounter/blob/master/LICENSE.txt',
  },
  title: 'ezCOUNTER Registry API',
  version,
};

const OPENAPI_TAGS = [
  { description: 'Health management', name: 'health' },
  { description: 'Data host management', name: 'datahost' },
  { description: 'Sync management', name: 'sync' },
  { description: 'Config management', name: 'config' },
];

/**
 * Fastify plugin to setup openapi
 *
 * @param fastify - The fastify instance
 * @param opts - The plugin options
 */
const plugin: FastifyPluginAsync<PluginOptions> = async (fastify, opts) => {
  await fastify.register(swagger, {
    openapi: {
      info: OPENAPI_INFOS,
      servers: [{ description: 'Direct', url: '/' }],
      tags: OPENAPI_TAGS,
    },
    transform: opts.transform,
    transformObject: opts.transformObject,
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/doc',
    staticCSP: true,
  });
};

// Register plugin
export const openapiPlugin = fp(plugin, {
  encapsulate: false,
  name: 'ezc-v1-openapi',
});

/*
 * Common API schemas
 */
export const schemas = {
  security: {},
};
