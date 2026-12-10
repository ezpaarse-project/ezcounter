import type { EnrichJobContent } from '@ezcounter/dto/queues';

import type { EnrichResult, Enricher, NextEnrich } from '../dto/read';
import { getEnrichStatus } from './read';

/**
 * Create pipeline for enrich jobs
 *
 * @param enrichers - The enrichers to chain
 * @param params - The params to pass to all enrichers
 *
 * @returns The result of the pipeline
 */
export async function createEnrichPipeline<
  EnrichOptions,
  EnrichData extends Record<string, unknown>,
>(
  enrichers: Enricher<EnrichOptions, EnrichData>[],
  params: { content: EnrichJobContent; options: EnrichOptions }
): Promise<true> {
  // No need to pipeline
  if (enrichers.length === 0) {
    return true;
  }

  const [first, ...parts] = enrichers;
  // Data to resolve - Will be updated by parts
  const previous: EnrichResult<EnrichData> = { data: null, status: 'miss' };
  // Payload to pass to parts
  const payload = { ...params, result: previous };

  /**
   * Create next handler after current part resolved data
   *
   * @param index - The index of the part
   *
   * @returns The next handler
   */
  const resolveChain = (index = 0): NextEnrich<EnrichData> => {
    if (index >= parts.length) {
      return () => Promise.resolve();
    }

    return async (result, status) => {
      previous.status = getEnrichStatus(previous.status, status);
      previous.data =
        previous.data || result
          ? ({ ...previous.data, ...result } as EnrichData)
          : null;

      await parts[index](payload, resolveChain(index + 1));
    };
  };

  // Resolve chain then call first part using chain
  const chain = resolveChain();
  await first(payload, chain);

  return true;
}
