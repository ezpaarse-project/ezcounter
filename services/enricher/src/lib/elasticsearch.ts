import { Client, type estypes as elastic } from '@elastic/elasticsearch';

import type { Heartbeat } from '@ezcounter/heartbeats/dto';

import { appConfig } from '~/lib/config';
import { appLogger } from '~/lib/logger';

const config = appConfig.elasticsearch;
const logger = appLogger.child(
  { scope: 'elastic' },
  {
    redact: {
      censor: (value) => value && ''.padStart(`${value}`.length, '*'),
      paths: ['config.password', 'config.apiKey'],
    },
  }
);

/**
 * Test connection to cluster
 *
 * @param client - The ES client
 */
async function testConnection(client: Client): Promise<void> {
  try {
    await client.ping();

    logger.info({ config, msg: 'Connected to ElasticSearch' });
  } catch (error) {
    logger.error({
      config,
      err: error,
      msg: 'Unable to connect to ElasticSearch',
    });
  }
}

/**
 * Setup ElasticSearch connection
 *
 * @returns ElasticSearch client
 */
function setupElasticSearch(): Client {
  const client = new Client({
    auth: config.apiKey
      ? { apiKey: config.apiKey }
      : { password: config.password, username: config.username },
    nodes: config.nodes.map((node) => ({
      tls: {
        rejectUnauthorized: node.tls?.rejectUnauthorized ?? false,
      },
      url: new URL(node.url),
    })),
  });

  void testConnection(client);

  const onShutdown = async (): Promise<void> => {
    await client.close();
  };

  process.on('SIGINT', onShutdown);
  process.on('SIGTERM', onShutdown);

  return client;
}

/**
 * The ElasticSearch client
 */
const esClient = setupElasticSearch();

export { type estypes as elastic } from '@elastic/elasticsearch';

/**
 * Execute a dummy query to check if the ES connection is working
 *
 * @returns If the connection is working
 */
export async function esPing(): Promise<
  Omit<Heartbeat, 'nextAt' | 'updatedAt'>
> {
  const {
    nodes: { versions, fs },
    cluster_name,
  } = await esClient.cluster.stats();

  return {
    filesystems: [
      {
        available: fs.available_in_bytes ?? 0,
        name: 'elastic',
        total: fs.total_in_bytes ?? 0,
        used: (fs.total_in_bytes ?? 0) - (fs.available_in_bytes ?? 0),
      },
    ],
    hostname: cluster_name,
    service: 'elastic',
    version: versions.at(0),
  };
}

export type BulkIndexOperation = {
  action: elastic.BulkIndexOperation;
  document: Record<string, unknown>;
};

export type BulkIndexResult = {
  errors: Error[];
  created: string[];
  updated: string[];
};

/**
 * Shorthand to index multiple documents
 *
 * @param operations - The operations to execute
 *
 * @returns The result of the bulk operation
 */
export async function esBulkIndex(
  operations: BulkIndexOperation[]
): Promise<BulkIndexResult> {
  const { items } = await esClient.bulk<elastic.BulkResponse>({
    body: operations.flatMap(({ action: index, document }) => [
      { index },
      document,
    ]),
  });

  const results: BulkIndexResult = {
    created: [],
    errors: [],
    updated: [],
  };

  for (const { index } of items) {
    const { result, error, _id: id } = index ?? {};
    if (result && id) {
      switch (result) {
        case 'created':
          results.created.push(id);
          break;
        case 'updated':
          results.updated.push(id);
          break;

        default:
          break;
      }
    }

    if (error) {
      const err = new Error(error.reason ?? 'Unknown error from ElasticSearch');
      err.name = error.type;
      results.errors.push(err);
    }
  }

  return results;
}
