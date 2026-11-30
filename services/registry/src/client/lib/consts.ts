import type { DataState } from '@pinia/colada';
import type { DataTableHeader } from 'vuetify';
import type { VDataTableServer } from 'vuetify/components';

import type {
  PaginationMeta,
  SuccessResponse,
} from '~/routes/v1/shared/responses';

/**
 * Type helper to have available options for a `v-data-table-server`
 *
 * The omit is used to "fix" type (TS bug ?)
 */
export type VDataTableOptions = Omit<
  InstanceType<typeof VDataTableServer>['$props'],
  ''
>;

/**
 * Type helper to have autocompletion for `name` in headers
 */
export type VDataTableHeader<Type> =
  | DataTableHeader
  | (DataTableHeader & { value: keyof Type });

/**
 * Type helper around pinia/colada's state handling paginated data
 */
export type PaginatedState<Type> = DataState<
  SuccessResponse<Type[], PaginationMeta>,
  Error
>;

/** Releases supported by ezCOUNTER, sorted from latest */
export const SUPPORTED_RELEASES = ['5.1', '5'] as const;

/** Reports from the COUNTER standard */
export const STANDARD_REPORTS = ['PR', 'DR', 'TR', 'IR'] as const;

/** Views from the COUNTER standard */
export const STANDARD_VIEWS = [
  'PR_P1',
  'DR_D1',
  'DR_D2',
  'TR_B1',
  'TR_B2',
  'TR_B3',
  'TR_J1',
  'TR_J2',
  'TR_J3',
  'TR_J4',
  'IR_A1',
  'IR_M1',
] as const;
