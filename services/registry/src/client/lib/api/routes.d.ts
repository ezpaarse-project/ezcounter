import type { AppPublicConfig } from '~/lib/config.ts';

import type { DataHostRelease } from '~/models/datahost-release/dto/index.ts';
import type { DataHostReport } from '~/models/datahost-report/dto/index.ts';
import type { DataHost } from '~/models/datahost/dto/index.ts';

import type {
  EmptyResponse,
  PaginationMeta,
  SuccessResponse,
} from '~/routes/v1/shared/responses.ts';

export type APIMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Available routes from API with their success response type
 *
 * It is a union of records to allow looking for routes while still avoiding conflicts
 * and providing easy way to add/change routes
 *
 * Format: Record<RouteUrl/, { METHOD: ResponseType }>
 */
// oxfmt-ignore
export type APIRoutes =
  & Record<'/config/', {
    GET: SuccessResponse<AppPublicConfig>;
  }>
  & Record<'/datahosts/', {
    GET: SuccessResponse<DataHost[], PaginationMeta>;
    POST: SuccessResponse<DataHost>;
  }>
  & Record<`/datahosts/${string}/`, {
    GET: SuccessResponse<DataHost>;
    PUT: SuccessResponse<DataHost>;
    DELETE: EmptyResponse;
  }>
  & Record<`/datahosts/${string}/available-releases/`, {
    GET: SuccessResponse<DataHostRelease[], PaginationMeta>;
    POST: SuccessResponse<DataHostRelease>;
  }>
  & Record<`/datahosts/${string}/available-releases/${'5' | '5.1'}/`, {
    GET: SuccessResponse<DataHostRelease>;
    PUT: SuccessResponse<DataHostRelease>;
    DELETE: EmptyResponse;
  }>
  & Record<`/datahosts/${string}/available-releases/${'5' | '5.1'}/available-reports/`, {
    GET: SuccessResponse<DataHostReport[], PaginationMeta>;
    POST: SuccessResponse<DataHostReport>;
  }>
  & Record<`/datahosts/${string}/available-releases/${'5' | '5.1'}/available-reports/${string}/`, {
    GET: SuccessResponse<DataHostReport>;
    PUT: SuccessResponse<DataHostReport>;
    DELETE: EmptyResponse;
  }>;

/** Type for the default success response */
export type APIDefaultResponse = SuccessResponse<
  unknown,
  PaginationMeta | undefined
>;

/** Type to extract response success for a given route and method */
export type APIRouteResponse<
  Route extends string,
  Method extends APIMethod,
> = Route extends keyof APIRoutes
  ? Method extends keyof APIRoutes[Route]
    ? APIRoutes[Route][Method]
    : APIDefaultResponse
  : APIDefaultResponse;
