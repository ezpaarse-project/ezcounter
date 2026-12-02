import type { FastifyPluginAsync } from 'fastify';
import proxy from '@fastify/http-proxy';

import { appConfig } from '~/lib/config';

import { v1 } from './v1';

export const routes: FastifyPluginAsync = async (fastify) => {
  // Proxy to registry
  if (URL.canParse(appConfig.dataHost.registry.baseURL)) {
    await fastify.register(proxy, {
      prefix: '/registry',
      upstream: appConfig.dataHost.registry.baseURL,
      websocket: process.env.NODE_ENV !== 'production',
    });
  }

  // Default version
  await fastify.register(v1, { prefix: '/api' });

  // API versions
  await fastify.register(v1, { prefix: '/api/v1' });
};
