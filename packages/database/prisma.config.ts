import { join } from 'node:path';

import { defineConfig } from 'prisma/config';

/**
 * @param key - The key to look in env
 *
 * @returns The value from env or empty string
 */
const env = (key: Uppercase<string>): string =>
  process.env[`EZCOUNTER_${key}`] || process.env[key] || '';

// Parse URL from env
const url = URL.parse(env('POSTGRES_URL'));
if (url) {
  url.username = env('POSTGRES_USER');
  url.password = env('POSTGRES_PASSWORD');
}

export default defineConfig({
  datasource: {
    url: url?.href,
  },

  schema: join('prisma'),
});
