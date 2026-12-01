import type { DataHost } from '@ezcounter/dto/models/datahost';
import type { DataHostRelease } from '@ezcounter/dto/models/datahost-release';
import type {
  HarvestRequestContent,
  HarvestRequestData,
} from '@ezcounter/dto/queues';

import { RegistryModel } from '~/models/registry';

/**
 * Type for the context of a harvest request
 */
export type HarvestRequestContext = {
  content: HarvestRequestContent;
  dataHost: DataHost;
  release: DataHostRelease;
};

/**
 * Resolve the request contexts per hostname
 *
 * Allows to run multiple requests in parallel but only one per hostname
 *
 * @param request - The request to resolve
 * @param tx - The DB transaction
 *
 * @returns The resolved request contexts per hostname
 */
export async function resolveRequestContextPerHostname(
  request: HarvestRequestData
): Promise<Map<string | undefined, HarvestRequestContext[]>> {
  const registry = new RegistryModel();

  const resolved = await Promise.allSettled(
    request.map(async (content): Promise<HarvestRequestContext> => {
      const {
        download: { dataHost, release },
      } = content;

      return {
        content,
        dataHost: await registry.findOneHost(dataHost.id),
        release: await registry.findOneRelease(dataHost.id, release),
      };
    })
  );

  const items = resolved
    .filter((result) => result.status === 'fulfilled')
    .map(({ value }) => value);

  return Map.groupBy(
    items,
    ({ release }) => URL.parse(release?.baseURL ?? '')?.hostname
  );
}
