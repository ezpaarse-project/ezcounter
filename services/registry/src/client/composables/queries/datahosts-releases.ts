import { defineMutation, useMutation, useQueryCache } from '@pinia/colada';

import type {
  CreateDataHostRelease,
  DataHostRelease,
  DataHostReleaseID,
  UpdateDataHostRelease,
} from '~/models/datahost-release/dto';

import { $fetch } from '@/lib/api';

/**
 * Shorthand to get the cache key for a release
 *
 * @param id - The ID of the release
 *
 * @returns The cache key
 */
export const calcReleaseCacheKey = (id: DataHostReleaseID): string[] => [
  'datahost-releases',
  id.dataHostId,
  id.releaseId,
];

/**
 * Mutation to upsert release of a data host with optimistic updates
 */
export const useUpsertDataHostRelease = defineMutation(() => {
  const queryCache = useQueryCache();

  const mutation = useMutation(
    // oxlint-disable-next-line sort-keys - `onMutate` must be the first hook for type inference
    {
      mutation: ({
        dataHostId,
        releaseId,
        ...body
      }: CreateDataHostRelease | UpdateDataHostRelease) =>
        $fetch(`/datahosts/${dataHostId}/available-releases/${releaseId}/`, {
          body,
          method: 'PUT',
        }),
      onMutate: (body) => {
        const key = calcReleaseCacheKey(body);
        const previous = queryCache.getQueryData<DataHostRelease>(key);
        const actual = { ...previous, ...body };

        queryCache.setQueryData(key, actual);
        queryCache.cancelQueries({ key });

        return { actual, previous };
      },
      // oxlint-disable-next-line max-params
      onSettled: (data, error, vars, { actual }) => {
        if (actual) {
          queryCache.invalidateQueries({ key: calcReleaseCacheKey(actual) });
        }
      },
      onError: (error, body, { actual, previous }) => {
        const key = calcReleaseCacheKey(body);
        if (actual === queryCache.getQueryData(key)) {
          queryCache.setQueryData(key, previous);
        }
      },
      onSuccess: (data, body, { actual }) => {
        queryCache.setQueryData(calcReleaseCacheKey(actual), data.content);
      },
    }
  );

  return mutation;
});

/**
 * Mutation to delete release of a data host with optimistic updates
 */
export const useDeleteDataHostRelease = defineMutation(() => {
  const queryCache = useQueryCache();

  const mutation = useMutation(
    // oxlint-disable-next-line sort-keys - `onMutate` must be the first hook for type inference
    {
      mutation: (body: DataHostReleaseID) =>
        $fetch(
          `/datahosts/${body.dataHostId}/available-releases/${body.releaseId}/`,
          {
            method: 'DELETE',
          }
        ),
      onMutate: (body) => {
        const key = calcReleaseCacheKey(body);
        const previous = queryCache.getQueryData<DataHostRelease>(key);

        queryCache.setQueryData(key, undefined);
        queryCache.cancelQueries({ key });

        return { previous };
      },
      // oxlint-disable-next-line max-params
      onSettled: (data, error, vars, { previous }) => {
        if (previous) {
          queryCache.invalidateQueries({ key: calcReleaseCacheKey(previous) });
        }
      },
      onError: (error, body, { previous }) => {
        const key = calcReleaseCacheKey(body);
        if (!queryCache.getQueryData(key)) {
          queryCache.setQueryData(key, previous);
        }
      },
      onSuccess: (data, body) => {
        queryCache.setQueryData(calcReleaseCacheKey(body), undefined);
      },
    }
  );

  return mutation;
});
