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
  /** Query utilities */
  queryOptions: {
    keys: ComputedRef<string[]>;
    params: ComputedRef<Record<string, unknown>>;
  };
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

  return {
    itemsPerPage: count,
    order,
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
    sort,
  };
}
