import { defineMutation, useMutation, useQueryCache } from '@pinia/colada';

import type {
  CreateDataHostReport,
  DataHostReport,
  DataHostReportID,
  UpdateDataHostReport,
} from '~/models/datahost-report/dto';

import { $fetch } from '@/lib/api';

/**
 * Shorthand to get the cache key for a report
 *
 * @param id - The ID of the report
 *
 * @returns The cache key
 */
export const calcReportCacheKey = (id: DataHostReportID): string[] => [
  'datahost-reports',
  id.dataHostId,
  id.releaseId,
  id.reportId,
];

/**
 * Mutation to upsert data host with optimistic updates
 */
export const useUpsertDataHostReport = defineMutation(() => {
  const queryCache = useQueryCache();

  const mutation = useMutation(
    // oxlint-disable-next-line sort-keys - `onMutate` must be the first hook for type inference
    {
      mutation: ({
        dataHostId,
        releaseId,
        reportId,
        ...body
      }: CreateDataHostReport | UpdateDataHostReport) =>
        $fetch(
          `/datahosts/${dataHostId}/available-releases/${releaseId}/available-reports/${reportId}/`,
          { body, method: 'PUT' }
        ),
      onMutate: (body) => {
        const key = calcReportCacheKey(body);
        const previous = queryCache.getQueryData<DataHostReport>(key);
        const actual = { ...previous, ...body };

        queryCache.setQueryData(key, actual);
        queryCache.cancelQueries({ key });

        return { actual, previous };
      },
      // oxlint-disable-next-line max-params
      onSettled: (data, error, vars, { actual }) => {
        if (actual) {
          queryCache.invalidateQueries({ key: calcReportCacheKey(actual) });
        }
      },
      onError: (error, body, { actual, previous }) => {
        const key = calcReportCacheKey(body);
        if (actual === queryCache.getQueryData(key)) {
          queryCache.setQueryData(key, previous);
        }
      },
      onSuccess: (data, body, { actual }) => {
        queryCache.setQueryData(calcReportCacheKey(actual), data.content);
      },
    }
  );

  return mutation;
});

/**
 * Mutation to delete data host with optimistic updates
 */
// oxlint-disable-next-line max-lines-per-function
export const useDeleteDataHostReport = defineMutation(() => {
  const queryCache = useQueryCache();

  const mutation = useMutation(
    // oxlint-disable-next-line sort-keys - `onMutate` must be the first hook for type inference
    {
      mutation: (body: DataHostReportID) =>
        $fetch(
          `/datahosts/${body.dataHostId}/available-releases/${body.releaseId}/available-reports/${body.reportId}/`,
          { method: 'DELETE' }
        ),
      onMutate: (body) => {
        const key = calcReportCacheKey(body);
        const previous = queryCache.getQueryData<DataHostReport>(key);

        queryCache.setQueryData(key, undefined);
        queryCache.cancelQueries({ key });

        return { previous };
      },
      // oxlint-disable-next-line max-params
      onSettled: (data, error, vars, { previous }) => {
        if (previous) {
          queryCache.invalidateQueries({ key: calcReportCacheKey(previous) });
        }
      },
      onError: (error, body, { previous }) => {
        const key = calcReportCacheKey(body);
        if (!queryCache.getQueryData(key)) {
          queryCache.setQueryData(key, previous);
        }
      },
      onSuccess: (data, body) => {
        queryCache.setQueryData(calcReportCacheKey(body), undefined);
      },
    }
  );

  return mutation;
});
