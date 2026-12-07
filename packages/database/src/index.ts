import type { Logger } from 'pino';
import { PrismaPg } from '@prisma/adapter-pg';

import type { Heartbeat } from '@ezcounter/heartbeats/dto';

import { PrismaClient } from '../.prisma/client';

type DatabaseConfig = {
  url: string;
  username: string;
  password: string;
};

/**
 * Test connection to database
 *
 * @param logger - The app logger
 * @param client - The DB client
 * @param config - The configuration to setup client
 */
async function testConnection(
  logger: Logger,
  client: PrismaClient,
  config: DatabaseConfig
): Promise<void> {
  try {
    const [{ result }] = await client.$queryRaw<
      [{ result: number }]
    >`SELECT 1+1 AS result;`;

    if (result !== 2) {
      throw new Error("Database can't do maths");
    }

    logger.info({ config, msg: 'Connected to database' });
  } catch (error) {
    logger.error({ config, err: error, msg: 'Unable to connect to database' });
  }
}

export * from '../.prisma/client';

/**
 * Setup DB connection
 *
 * @param logger - The app logger
 * @param config - The configuration to setup client
 *
 * @returns The DB client
 */
export function setupDB(logger: Logger, config: DatabaseConfig): PrismaClient {
  // TODO: Support cluster - cf. elastic config
  const url = new URL(config.url);
  url.username = config.username;
  url.password = config.password;

  const schema = url.searchParams.get('schema') ?? undefined;
  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url.href }, { schema }),
    // Disable formatted errors in production
    errorFormat: process.env.NODE_ENV === 'production' ? 'minimal' : 'pretty',
    // Disable logger of Prisma, in order to events to our own
    log: [
      { emit: 'event', level: 'error' },
      { emit: 'event', level: 'info' },
      { emit: 'event', level: 'query' },
      { emit: 'event', level: 'warn' },
    ],
  });

  // Link events to logger
  client.$on('query', (event) => {
    logger.trace({ ...event, durationUnit: 'ms' });
  });
  client.$on('info', (event) => {
    logger.info({ ...event, message: undefined, msg: event.message });
  });
  client.$on('warn', (event) => {
    logger.warn({ ...event, message: undefined, msg: event.message });
  });
  client.$on('error', (event) => {
    logger.error({ ...event, message: undefined, msg: event.message });
  });

  void testConnection(logger, client, config);

  return client;
}

/**
 * Check DB status
 *
 * @param client - The DB client
 *
 * @returns The DB information, in the format of a heartbeat
 */
export async function pingDB(
  client: PrismaClient
): Promise<Omit<Heartbeat, 'nextAt' | 'updatedAt'>> {
  const [{ hostname, version, usage, db }] = await client.$queryRaw<
    { hostname: string; version: string; db: string; usage: string }[]
  >`
  SELECT inet_server_addr() AS hostname,
    version()::text,
    current_database()::text AS db,
    pg_database_size(current_database())::text AS usage
  `;

  const versionMatch = /^PostgreSQL (?<version>\S+) /v.exec(version);

  return {
    filesystems: [
      {
        available: -1,
        name: `[database] ${db}`,
        total: -1,
        used: Number(usage),
      },
    ],
    hostname,
    service: 'database',
    version: versionMatch?.groups?.version,
  };
}
