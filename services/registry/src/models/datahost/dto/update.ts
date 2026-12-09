import type { z } from '@ezcounter/dto';

import { DataHost } from './read';

/**
 * Validation for updating a Data Host
 */
export const UpdateDataHost = DataHost
  // Readonly properties
  .omit({
    _appliedChanges: true,
    _availableReleaseIds: true,
    createdAt: true,
    updatedAt: true,
  })
  // Optional properties (have default in db schema)
  .partial({
    enabled: true,
    params: true,
    requiredAuth: true,
    sourceURL: true,
  });

/**
 * Type for updating a Data Host
 */
export type UpdateDataHost = z.infer<typeof UpdateDataHost>;
