import { merge } from 'es-toolkit';
import { FetchError, type FetchOptions, ofetch } from 'ofetch';

import type { DataHostRelease } from '~/models/datahost-release/dto/index.ts';
import type { DataHostReport } from '~/models/datahost-report/dto/index.ts';
import type { DataHost } from '~/models/datahost/dto/index.ts';

import type {
  ErrorResponse,
  PaginationMeta,
  SuccessResponse,
} from '~/routes/v1/shared/responses.ts';

/**
 * Available routes from API with their success response type
 *
 * It is a union of records to allow looking for routes while still avoiding conflicts
 * and providing easy way to add/change routes
 *
 * Format: Record<RouteUrl/, ResponseType>
 */
// oxfmt-ignore
type APIRoutes =
  & Record<'/datahosts/', SuccessResponse<DataHost[], PaginationMeta>>
  & Record<`/datahosts/${string}/`, SuccessResponse<DataHost>>
  & Record<`/datahosts/${string}/available-releases/`, SuccessResponse<DataHostRelease[], PaginationMeta>>
  & Record<`/datahosts/${string}/available-releases/${'5' | '5.1'}/`, SuccessResponse<DataHostRelease>>
  & Record<`/datahosts/${string}/available-releases/${'5' | '5.1'}/available-reports/`, SuccessResponse<DataHostReport[], PaginationMeta>>
  & Record<`/datahosts/${string}/available-releases/${'5' | '5.1'}/available-reports/${string}/`, SuccessResponse<DataHostReport>>;

/** Type to extract response success */
type APIFetchResponse<Route extends string> = Route extends keyof APIRoutes
  ? APIRoutes[Route]
  : SuccessResponse<unknown, PaginationMeta | undefined>;

/**
 * Wrapper around `ofetch` to request API
 *
 * @param route - The route to request
 * @param options - Additional options to provide
 *
 * @returns Promise with the request result
 */
export async function $fetch<Route extends string = keyof APIRoutes>(
  route: Route,
  options: FetchOptions<'json'> = {}
): Promise<APIFetchResponse<Route>> {
  const opts = merge<FetchOptions<'json'>, FetchOptions<'json'>>(
    {
      baseURL: '/api/v1',
    },
    options
  );

  try {
    const response = await ofetch<APIFetchResponse<Route>>(route, opts);

    return response;
  } catch (error) {
    let err = new Error('Something wrong happened', { cause: error });

    if (error instanceof FetchError && error.data) {
      const data = (error.data as ErrorResponse).error;
      error.message = data.message;
      error.cause = data.cause;
    }

    if (error instanceof Error) {
      err = error;
    }

    throw err;
  }
}
