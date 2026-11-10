import type { AsyncStatus, DataState } from '@pinia/colada';
import type { DataTableHeader } from 'vuetify';
import type { VDataTableServer } from 'vuetify/components';
import {
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
  computed,
  shallowRef,
  toValue,
} from 'vue';

import type {
  PaginationMeta,
  SuccessResponse,
} from '~/routes/v1/shared/responses';

/**
 * Type helper to have available options for a `v-data-table-server`
 *
 * The omit is used to "fix" type (TS bug ?)
 */
type VDataTableOptions = Omit<
  InstanceType<typeof VDataTableServer>['$props'],
  ''
>;

/**
 * Type helper to have autocompletion for `name` in headers
 */
type VDataTableHeader<Type> =
  | DataTableHeader
  | (DataTableHeader & { value: keyof Type });

type UseDataTableOptions<Type> = {
  headers: MaybeRefOrGetter<VDataTableHeader<Type>[]>;
  state: MaybeRefOrGetter<
    DataState<SuccessResponse<Type[], PaginationMeta>, Error>
  >;
  status: MaybeRefOrGetter<AsyncStatus>;
};

type UseDataTableReturn = {
  tableOptions: ComputedRef<VDataTableOptions>;
};

type UseServerPaginationOptions = {
  order?: 'asc' | 'desc';
  sort?: string;
};

/**
 * Return type of the composable
 */
type UseServerPaginationReturn = {
  /** Page of the table */
  page: Ref<number>;
  /** Number of items in the table */
  itemsPerPage: Ref<number>;
  /** Query utilities */
  queryOptions: {
    keys: ComputedRef<string[]>;
    params: ComputedRef<Record<string, unknown>>;
  };
  /** Composable to manage `v-data-table-server` options */
  useDataTable: <Type>(opts: UseDataTableOptions<Type>) => UseDataTableReturn;
};

// oxlint-disable-next-line no-magic-numbers - Default value
const count = shallowRef(10);

/**
 * Helper to manage server-side pagination
 *
 * @param rootOpts - Options to paginate
 *
 * @returns Refs used to paginate and utilities to query/show data
 */
// oxlint-disable-next-line max-lines-per-function
export function useAPIPagination(
  rootOpts: UseServerPaginationOptions = {}
): UseServerPaginationReturn {
  const order = shallowRef(rootOpts.order ?? 'asc');
  const page = shallowRef(1);
  const sort = shallowRef(rootOpts.sort);

  const useDataTable = <Type>(
    opts: UseDataTableOptions<Type>
  ): UseDataTableReturn => ({
    tableOptions: computed(() => {
      const { data } = toValue(opts.state);
      const status = toValue(opts.status);

      return {
        headers: toValue(opts.headers),
        items: data?.content ?? [],
        itemsLength: data?.meta.total ?? 0,
        itemsPerPage: count.value,
        loading: status === 'loading' && 'primary',
        'onUpdate:itemsPerPage': (value) => {
          count.value = value;
        },
        'onUpdate:sortBy': ([col]) => {
          sort.value = col?.key;
          order.value = col?.order;
        },
        sortBy: sort.value
          ? [{ key: sort.value, order: order.value }]
          : undefined,
      };
    }),
  });

  return {
    itemsPerPage: count,
    page,
    queryOptions: {
      keys: computed(() => [
        `count=${count.value}|order=${order.value}|page=${page.value}|sort=${sort.value}`,
      ]),
      params: computed(() => ({
        count: count.value,
        order: order.value,
        page: page.value,
        sort: sort.value,
      })),
    },
    useDataTable,
  };
}
