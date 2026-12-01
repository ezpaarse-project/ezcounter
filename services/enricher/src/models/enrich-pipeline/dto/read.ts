import type { EnrichJobContent } from '@ezcounter/dto/queues';

/**
 * Possible status for enrich part with priority
 */
export enum ENRICH_STATUS_PRIORITIES {
  miss = 0,
  remote = 3,
  skipped = 1,
  store = 2,
}

export type EnrichResult<EnrichData> = {
  data: EnrichData | null;
  status: EnrichStatus;
};

export type EnrichStatus = keyof typeof ENRICH_STATUS_PRIORITIES;

/**
 * Type for next function in enricher pipeline
 */
export type NextEnrich<EnrichData> = (
  data: EnrichData | null,
  status: EnrichStatus
) => Promise<void>;

/**
 * Type for defining enricher
 */
export type Enricher<EnrichOptions, EnrichData> = (
  job: {
    content: EnrichJobContent;
    options: EnrichOptions;
    result: EnrichResult<EnrichData>;
  },
  next: NextEnrich<EnrichData>
) => Promise<true>;
