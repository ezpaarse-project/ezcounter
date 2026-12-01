import type { EnrichOpenAlexOptions } from '@ezcounter/dto/enrich';
import type { EnrichJobContent } from '@ezcounter/dto/queues';

import type { Enricher, NextEnrich } from '~/models/enrich-pipeline/dto';
import { createEnrichPipeline } from '~/models/enrich-pipeline';
import { getDOIOfItem } from '~/models/report-item/helpers/identifiers';

import type { OpenAlexWork } from './dto';
import { getWorkByDOI } from './client';

/**
 * Type for the enriched data from OpenAlex
 */
type EnrichOpenAlexData = {
  X_OpenAlex: {
    countries: string[];
    domain?: string;
    ids: Record<string, string | null>;
    is_oa: boolean;
    language?: string;
    oa_status: 'diamond' | 'gold' | 'hybrid' | 'bronze' | 'green' | 'closed';
    publication_year?: number;
    title?: string;
  };
};

/**
 * Shorthand for Enricher
 */
type OpenAlexEnricher = Enricher<EnrichOpenAlexOptions, EnrichOpenAlexData>;

/**
 * Transform work from OpenAlex into enrich data added to documents
 *
 * @param work - The work from OpenAlex
 *
 * @returns The enrich Data
 */
function transformWorkToEnrichData(work: OpenAlexWork): EnrichOpenAlexData {
  // Guess countries of publication by looking at first author
  const countries = [
    ...new Set<string>(
      work.authorships
        .find(({ author_position }) => author_position === 'first')
        ?.institutions?.map((institution) => institution.country_code)
        // oxlint-disable-next-line unicorn/prefer-native-coercion-functions - Type Guard
        .filter((value): value is string => Boolean(value))
    ),
  ];

  return {
    X_OpenAlex: {
      countries,
      domain: work.primary_topic?.domain.display_name,
      ids: {
        doi: work.ids.doi,
        mag: work.ids.mag ?? null,
        openalex: work.ids.openalex,
        pmcid: work.ids.pmcid ?? null,
        pmid: work.ids.pmid ?? null,
      },
      is_oa: work.open_access.is_oa,
      language: work.language ?? undefined,
      oa_status: work.open_access.oa_status,
      publication_year: work.publication_year ?? undefined,
      title: work.title ?? undefined,
    },
  };
}

/**
 * Enrich item using DOI found
 *
 * @param job - The OpenAlex enrich job
 * @param job.content - The item to enrich
 * @param next - The next enrich part to call
 *
 * @returns Promise that resolves true when further fetch are possible
 */
const enrichWithDoi: OpenAlexEnricher = async ({ content }, next) => {
  // If Release is absent, it's a COUNTER 5 Report
  const release = content.header.Release || '5';

  // Resolve identifiers
  const doi = getDOIOfItem(content.item, release);
  if (!doi) {
    // oxlint-disable-next-line node/callback-return - callback and return have 2 different meaning
    await next(null, 'skipped');
    return true;
  }

  // Fetch item using found identifier
  await getWorkByDOI(doi, (work, status) =>
    next(work && transformWorkToEnrichData(work), status)
  );

  return true;
};

/**
 * Get OpenAlex data for a given item
 *
 * @param content - The item to enrich
 * @param options - The options to use for OpenAlex enrichment
 * @param next - Callback with enriched data
 *
 * @returns Promise that resolves true when further fetch are possible
 */
export async function enrichItemUsingOpenAlex(
  content: EnrichJobContent,
  options: EnrichOpenAlexOptions,
  next: NextEnrich<EnrichOpenAlexData>
): Promise<true> {
  const resolve: OpenAlexEnricher = async ({ result }) => {
    // oxlint-disable-next-line node/callback-return
    await next(result.data, result.status);
    return true;
  };

  await createEnrichPipeline([enrichWithDoi, resolve], {
    content,
    options,
  });

  return true;
}
