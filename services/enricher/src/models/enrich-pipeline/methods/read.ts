import { ENRICH_STATUS_PRIORITIES, type EnrichStatus } from '../dto/read';

/**
 * Resolve status using priorities
 *
 * @param previous - The previous status
 * @param current - The current status
 *
 * @returns The new status
 */
export const getEnrichStatus = (
  previous: EnrichStatus,
  current: EnrichStatus
): EnrichStatus =>
  ENRICH_STATUS_PRIORITIES[
    Math.max(
      ENRICH_STATUS_PRIORITIES[previous],
      ENRICH_STATUS_PRIORITIES[current]
    )
  ] as EnrichStatus;
