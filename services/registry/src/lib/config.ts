import { pick } from 'es-toolkit/compat';
import { levels } from 'pino';

import { setupConfig } from '@ezcounter/config';
import { z } from '@ezcounter/dto';

import type defaultConfig from '../../config/default.json';

export const appConfig = setupConfig<typeof defaultConfig>({
  watch: {
    logger: {
      levels: levels.values,
      log: (message: string): boolean => process.stdout.write(`${message}\n`),
      meta: { name: 'api', scope: 'config' },
    },
  },
});

/**
 * Validation for the public view on app config
 */
export const AppPublicConfig = z.object({
  source: z.object({
    baseURL: z.url().or(z.literal('')),
  }),
});

/**
 * Type for the public view on app config
 */
export type AppPublicConfig = z.infer<typeof AppPublicConfig>;

export const appPublicConfig = pick(appConfig, []) as z.infer<
  typeof AppPublicConfig
>;
