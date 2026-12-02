import {
  type EnvOfConfig,
  defineDuration,
  defineJSON,
  defineNumber,
  defineString,
} from '@ezcounter/config/env';

import type defaultConfig from './default.json';

const envDefinition: EnvOfConfig<typeof defaultConfig> = {
  /** HTTP server configuration */
  http: {
    /**
     * Port that HTTP server will listen
     */
    port: defineNumber('HTTP_PORT'),
    /** TLS options */
    tls: {
      key: defineString('HTTP_TLS_KEY_PATH'),
      cert: defineString('HTTP_TLS_CERT_PATH'),
    },
    /** CORS options */
    cors: {
      /**
       * Origins allowed
       */
      allowedOrigins: defineString('ALLOWED_ORIGINS'),
      /**
       * Proxies allowed
       */
      allowedProxies: defineString('ALLOWED_PROXIES'),
    },
    /**
     * Public URL to access HTTP server - will be guessed if left empty
     */
    publicURL: defineString('HTTP_PUBLIC_URL'),
  },
  /** Log configuration */
  log: {
    /**
     * Minimum level to write
     *
     * Available levels: trace, debug, info, warn, fatal
     */
    level: defineString('LOG_LEVEL'),
    /**
     * Directory to output logs, won't write logs to disk if left empty
     *
     * Will still output logs to stdout
     */
    dir: defineString('LOG_DIR'),
    /**
     * Keys to ignore in logs
     */
    ignore: defineJSON('LOG_IGNORE'),
  },
  /** PostgreSQL configuration */
  postgres: {
    url: defineString('POSTGRES_URL'),
    username: defineString('POSTGRES_USER'),
    password: defineString('POSTGRES_PASSWORD'),
  },
  /** Source of local registry */
  source: {
    /**
     * URL to the source, can be another ezCOUNTER API, ezCOUNTER registry instance or COUNTER registry
     *
     * Will act as a local-only if left empty
     */
    baseURL: defineString('SOURCE_URL'),
    /**
     * API Key used to sync, needed with ezCOUNTER API and registry instance
     */
    apiKey: defineString('SOURCE_API_KEY'),
    /**
     * Retry configuration
     */
    retry: defineNumber('SOURCE_RETRY'),
    retryDelay: defineDuration('SOURCE_RETRY_DELAY', [
      'minutes',
      'seconds',
      'milliseconds',
    ]),
    /**
     * Timeout of the request
     */
    timeout: defineDuration('SOURCE_TIMEOUT', [
      'minutes',
      'seconds',
      'milliseconds',
    ]),
    /**
     * Cron expression describing how often sync should run
     */
    syncSchedule: defineString('SOURCE_SYNC_SCHEDULE'),
  },
};

export default envDefinition;
