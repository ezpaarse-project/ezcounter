import type { AsyncStatus } from '@pinia/colada';
import {
  type ComputedRef,
  type MaybeRefOrGetter,
  computed,
  toValue,
} from 'vue';

import type { PaginatedState, VDataTableOptions } from '@/lib/consts';

import type { UseAPIPaginationReturn } from './useAPIPagination';

/**
 * Return type of the composable
 */
export type UseDataTableReturn = {
  tableOptions: ComputedRef<VDataTableOptions>;
};

/**
 * Composable to manage `v-data-table-server` options
 *
 * @param pagination - Pagination options
 * @param opts - DataTable options
 *
 * @returns Props to manage `v-data-table-server`
 */
export function useDataTable<Type>(opts: {
  pagination: UseAPIPaginationReturn;
  state: MaybeRefOrGetter<PaginatedState<Type>>;
  status: MaybeRefOrGetter<AsyncStatus>;
}): UseDataTableReturn {
  const { page, sort, order, itemsPerPage } = opts.pagination;

  return {
    tableOptions: computed((): VDataTableOptions => {
      const { data } = toValue(opts.state);
      const status = toValue(opts.status);

      return {
        items: data?.content ?? [],
        itemsLength: data?.meta.total ?? 0,
        itemsPerPage: itemsPerPage.value,
        loading: status === 'loading' && 'primary',
        'onUpdate:itemsPerPage': (value) => {
          itemsPerPage.value = value;
        },
        'onUpdate:page': (value) => {
          page.value = value;
        },
        'onUpdate:sortBy': ([col]) => {
          sort.value = col?.key;
          order.value = col?.order;
        },
        page: page.value,
        sortBy: sort.value
          ? [{ key: sort.value, order: order.value }]
          : undefined,
      };
    }),
  };
}
