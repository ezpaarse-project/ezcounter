import type { z } from '@ezcounter/dto';

import { HarvestJob } from './read';

/**
 * Validation for updating a harvest job from DB
 */
export const CreateHarvestJob = HarvestJob.omit({
  createdAt: true,
  updatedAt: true,
}).partial({
  download: true,
  enrich: true,
  error: true,
  extract: true,
  forceDownload: true,
  hooks: true,
  insert: true,
  params: true,
  startedAt: true,
  timeout: true,
  took: true,
});

/**
 * Type for updating a harvest job from DB
 */
export type CreateHarvestJob = z.infer<typeof CreateHarvestJob>;
