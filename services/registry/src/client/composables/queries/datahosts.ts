import {
  defineMutation,
  defineQuery,
  useMutation,
  useQuery,
  useQueryCache,
} from '@pinia/colada';

import type {
  CreateDataHost,
  DataHost,
  UpdateDataHost,
} from '~/models/datahost/dto';

import { useAPIPagination } from '@/composables/useAPIPagination';
import { $fetch } from '@/lib/api';

/**
 * Paginated query to get data hosts
 */
export const usePaginatedDataHosts = defineQuery(() => {
  const { queryOptions, ...paginate } = useAPIPagination({
    sort: 'name',
  });

  const query = useQuery({
    key: () => ['datahosts', ...queryOptions.keys.value],
    query: ({ signal }) =>
      $fetch('/datahosts/', { query: queryOptions.params.value, signal }),
  });

  return {
    ...paginate,
    ...query,
  };
});

/**
 * Mutation to create data host
 */
export const useCreateDataHost = defineMutation(() => {
  const { mutateAsync, asyncStatus, ...mutation } = useMutation({
    mutation: (body: CreateDataHost) =>
      $fetch('/datahosts/', {
        body,
        method: 'POST',
      }),
  });

  return {
    ...mutation,
    createDataHost: mutateAsync,
    createStatus: asyncStatus,
  };
});

/**
 * Mutation to update data host with optimistic updates
 */
export const useUpdateDataHost = defineMutation(() => {
  const queryCache = useQueryCache();

  // oxlint-disable-next-line sort-keys - `onMutate` must be the first hook for type inference
  const { mutateAsync, asyncStatus, ...mutation } = useMutation({
    mutation: (body: UpdateDataHost) =>
      $fetch(`/datahosts/${body.id}/`, {
        body,
        method: 'PUT',
      }),
    onMutate: (body) => {
      const key = ['datahosts', body.id];
      const previous = queryCache.getQueryData<DataHost>(key);
      const actual = { ...previous, ...body };

      queryCache.setQueryData(key, actual);
      queryCache.cancelQueries({ key });

      return { actual, previous };
    },
    // oxlint-disable-next-line max-params
    onSettled: (data, error, vars, { actual }) => {
      if (actual) {
        queryCache.invalidateQueries({ key: ['datahosts', actual.id] });
      }
    },
    onError: (error, body, { actual, previous }) => {
      const key = ['datahosts', body.id];
      if (actual === queryCache.getQueryData(key)) {
        queryCache.setQueryData(key, previous);
      }
    },
    onSuccess: (data, body, { actual }) => {
      queryCache.setQueryData(['datahosts', actual.id], data.content);
    },
  });

  return {
    ...mutation,
    updateDataHost: mutateAsync,
    updateStatus: asyncStatus,
  };
});

/**
 * Mutation to delete data host with optimistic updates
 */
export const useDeleteDataHost = defineMutation(() => {
  const queryCache = useQueryCache();

  // oxlint-disable-next-line sort-keys - `onMutate` must be the first hook for type inference
  const { mutateAsync, asyncStatus, ...mutation } = useMutation({
    mutation: (body: { id: string }) =>
      $fetch(`/datahosts/${body.id}/`, {
        method: 'DELETE',
      }),
    onMutate: (body) => {
      const key = ['datahosts', body.id];
      const previous = queryCache.getQueryData<DataHost>(key);

      queryCache.setQueryData(key, undefined);
      queryCache.cancelQueries({ key });

      return { previous };
    },
    // oxlint-disable-next-line max-params
    onSettled: (data, error, vars, { previous }) => {
      if (previous) {
        queryCache.invalidateQueries({ key: ['datahosts', previous.id] });
      }
    },
    onError: (error, body, { previous }) => {
      const key = ['datahosts', body.id];
      if (!queryCache.getQueryData(key)) {
        queryCache.setQueryData(key, previous);
      }
    },
    onSuccess: (data, body) => {
      queryCache.setQueryData(['datahosts', body.id], undefined);
    },
  });

  return {
    ...mutation,
    deleteDataHost: mutateAsync,
    deleteStatus: asyncStatus,
  };
});
