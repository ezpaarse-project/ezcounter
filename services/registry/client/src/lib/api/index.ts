import { merge } from 'es-toolkit';
import { FetchError, type FetchOptions, ofetch } from 'ofetch';

import type { ErrorResponse } from '~/routes/v1/shared/responses.ts';

import type { APIMethod, APIRouteResponse, APIRoutes } from './routes.d.ts';

type APIFetchOptions<Method extends APIMethod> = FetchOptions<'json'> & {
  method?: Method;
};

/**
 * Wrapper around `ofetch` to request API
 *
 * @param route - The route to request
 * @param options - Additional options to provide
 *
 * @returns Promise with the request result
 */
export async function $fetch<
  Route extends string = keyof APIRoutes,
  Method extends APIMethod = 'GET',
>(
  route: Route,
  options: APIFetchOptions<Method> = {}
): Promise<APIRouteResponse<Route, Method>> {
  const opts = merge<APIFetchOptions<Method>, APIFetchOptions<Method>>(
    {
      baseURL: './api/v1',
    },
    options
  );

  try {
    const response = await ofetch<APIRouteResponse<Route, Method>>(route, opts);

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
