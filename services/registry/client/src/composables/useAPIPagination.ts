import { refDebounced } from '@vueuse/core';
import { type ComputedRef, type Ref, computed, shallowRef } from 'vue';

// oxlint-disable-next-line no-magic-numbers - Default value
const count = shallowRef(10);

/**
 * Return type of the composable
 */
export type UseAPIPaginationReturn = {
  /** Order to sort data */
  order: Ref<'asc' | 'desc'>;
  /** Page of the table */
  page: Ref<number>;
  /** Number of items in the table */
  itemsPerPage: Ref<number>;
  /** Keys to use in query */
  queryKeys: ComputedRef<string[]>;
  /** Params to use in query */
  queryParams: ComputedRef<Record<string, unknown>>;
  /** Search */
  search: Ref<string>;
  /** Key to sort data */
  sort: Ref<string | undefined>;
};

/**
 * Helper to manage server-side pagination
 *
 * @param rootOpts - Options to paginate
 *
 * @returns Refs used to paginate and utilities to query/show data
 */
// oxlint-disable-next-line max-lines-per-function
export function useAPIPagination(
  rootOpts: {
    order?: 'asc' | 'desc';
    sort?: string;
  } = {}
): UseAPIPaginationReturn {
  const order = shallowRef(rootOpts.order ?? 'asc');
  const page = shallowRef(1);
  const sort = shallowRef(rootOpts.sort);
  const search = shallowRef('');

  const debouncedSearch = refDebounced(search, 250);

  return {
    itemsPerPage: count,
    order,
    page,
    queryKeys: computed(() => [
      `count=${count.value}|order=${order.value}|page=${page.value}|sort=${sort.value}|q=${debouncedSearch.value}`,
    ]),
    queryParams: computed(() => ({
      count: count.value,
      order: order.value,
      page: page.value,
      // oxlint-disable-next-line id-length
      q: debouncedSearch.value || undefined,
      sort: sort.value,
    })),
    search,
    sort,
  };
}
