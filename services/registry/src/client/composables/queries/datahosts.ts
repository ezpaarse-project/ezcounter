import { defineMutation, useMutation, useQueryCache } from '@pinia/colada';

import type {
  CreateDataHost,
  DataHost,
  DataHostID,
  UpdateDataHost,
} from '~/models/datahost/dto';

import { $fetch } from '@/lib/api';

/**
 * Shorthand to get the cache key for a data host
 *
 * @param item - The ID of the data host
 *
 * @returns The cache key
 */
export const calcHostCacheKey = (item: { id: DataHostID }): string[] => [
  'datahost-releases',
  item.id,
];

/**
 * Mutation to create data host
 */
export const useCreateDataHost = defineMutation(() => {
  const mutation = useMutation({
    mutation: (body: CreateDataHost) =>
      $fetch('/datahosts/', {
        body,
        method: 'POST',
      }),
  });

  return mutation;
});

/**
 * Mutation to update data host with optimistic updates
 */
export const useUpdateDataHost = defineMutation(() => {
  const queryCache = useQueryCache();

  const mutation = useMutation(
    // oxlint-disable-next-line sort-keys - `onMutate` must be the first hook for type inference
    {
      mutation: (body: UpdateDataHost) =>
        $fetch(`/datahosts/${body.id}/`, {
          body,
          method: 'PUT',
        }),
      onMutate: (body) => {
        const key = calcHostCacheKey(body);
        const previous = queryCache.getQueryData<DataHost>(key);
        const actual = { ...previous, ...body };

        queryCache.setQueryData(key, actual);
        queryCache.cancelQueries({ key });

        return { actual, previous };
      },
      // oxlint-disable-next-line max-params
      onSettled: (data, error, vars, { actual }) => {
        if (actual) {
          queryCache.invalidateQueries({ key: calcHostCacheKey(actual) });
        }
      },
      onError: (error, body, { actual, previous }) => {
        const key = calcHostCacheKey(body);
        if (actual === queryCache.getQueryData(key)) {
          queryCache.setQueryData(key, previous);
        }
      },
      onSuccess: (data, body, { actual }) => {
        queryCache.setQueryData(calcHostCacheKey(actual), data.content);
      },
    }
  );

  return mutation;
});

/**
 * Mutation to delete data host with optimistic updates
 */
export const useDeleteDataHost = defineMutation(() => {
  const queryCache = useQueryCache();

  const mutation = useMutation(
    // oxlint-disable-next-line sort-keys - `onMutate` must be the first hook for type inference
    {
      mutation: (body: { id: string }) =>
        $fetch(`/datahosts/${body.id}/`, {
          method: 'DELETE',
        }),
      onMutate: (body) => {
        const key = calcHostCacheKey(body);
        const previous = queryCache.getQueryData<DataHost>(key);

        queryCache.setQueryData(key, undefined);
        queryCache.cancelQueries({ key });

        return { previous };
      },
      // oxlint-disable-next-line max-params
      onSettled: (data, error, vars, { previous }) => {
        if (previous) {
          queryCache.invalidateQueries({ key: calcHostCacheKey(previous) });
        }
      },
      onError: (error, body, { previous }) => {
        const key = calcHostCacheKey(body);
        if (!queryCache.getQueryData(key)) {
          queryCache.setQueryData(key, previous);
        }
      },
      onSuccess: (data, body) => {
        queryCache.setQueryData(calcHostCacheKey(body), undefined);
      },
    }
  );

  return mutation;
});
