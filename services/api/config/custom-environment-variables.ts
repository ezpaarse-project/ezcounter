import {
  type EnvOfConfig,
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
  /** Heartbeat configuration */
  heartbeat: {
    /**
     * Frequency for self reporting
     */
    self: defineNumber('HEARTBEAT_FREQUENCY'),
    /**
     * Frequency for reporting connected services
     *
     * Will use a dynamic frequency, defaulting to default when connection is lost
     */
    connected: {
      min: defineNumber('HEARTBEAT_EXTERNAL_FREQUENCY_MIN'),
      max: defineNumber('HEARTBEAT_EXTERNAL_FREQUENCY_MAX'),
    },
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
  /** RabbitMQ configuration */
  rabbitmq: {
    url: defineString('RABBITMQ_URL'),
    username: defineString('RABBITMQ_USERNAME'),
    password: defineString('RABBITMQ_PASSWORD'),
  },
  /** PostgreSQL configuration */
  postgres: {
    url: defineString('POSTGRES_URL'),
    username: defineString('POSTGRES_USER'),
    password: defineString('POSTGRES_PASSWORD'),
  },
  /** Remote data hosts configuration */
  dataHost: {
    /** Registry configuration */
    registry: {
      /**
       * The base url of the registry
       */
      baseURL: defineString('DATAHOST_REGISTRY_BASE_URL'),
      /**
       * The API Key to use when fetching registry
       */
      apiKey: defineString('DATAHOST_REGISTRY_API_KEY'),
    },
    /** Supported data configuration */
    supported: {
      /**
       * Delay to add between two fetchs of the same data host
       */
      fetchDelay: defineNumber('DATAHOST_SUPPORTED_REFRESH_JOB_DELAY'),
    },
  },
  /** Hooks related configuration */
  hooks: {
    /** Hosts that we should never make request to. Supports RegEx */
    bannedHosts: defineJSON('HOOKS_BANNED_HOSTS'),
  },
};

export default envDefinition;
