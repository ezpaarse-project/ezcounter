import { resolve } from 'node:path';

import type { FastifyPluginAsync } from 'fastify';
import serve from '@fastify/static';

import { v1 } from './v1';

// Root routes (client and public)
const routes: FastifyPluginAsync = async (fastify) => {
  await fastify.register(serve, {
    immutable: true,
    maxAge: '30d',
    root: [
      resolve(import.meta.dirname, 'client'),
      resolve(import.meta.dirname, 'public'),
    ],
  });

  fastify.route({
    // oxlint-disable-next-line require-await
    handler: async (req, reply) =>
      // Client should never be cached
      reply.sendFile('index.html', { immutable: false, maxAge: 0 }),
    method: 'GET',
    url: '/',
  });
};

export const router: FastifyPluginAsync = async (fastify) => {
  await fastify.register(routes);

  // Default version
  await fastify.register(v1, { prefix: '/api' });

  // API versions
  await fastify.register(v1, { prefix: '/api/v1' });
};
