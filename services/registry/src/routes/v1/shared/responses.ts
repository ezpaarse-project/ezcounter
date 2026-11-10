import { StatusCodes, getReasonPhrase } from 'http-status-codes';

import { z } from '@ezcounter/dto';

/**
 * Type for the expected reply from the HTTP server
 */
type MinimalReply = {
  statusCode: number;
};

/**
 * Validation for a basic response from the API
 */
const BaseResponse = z.object({
  apiVersion: z.int().min(1),

  status: z
    .object({ code: z.enum(StatusCodes), message: z.string() })
    .describe('HTTP Status'),
});

/**
 * Type for a basic response from the API
 */
type BaseResponse = z.infer<typeof BaseResponse>;

/**
 * Build a basic response from the API
 *
 * @param reply - The original reply
 *
 * @returns The response that will be sent to clients
 */
const buildBaseResponse = (reply: MinimalReply): BaseResponse => ({
  apiVersion: 1,
  status: {
    code: reply.statusCode,
    message: getReasonPhrase(reply.statusCode),
  },
});

/**
 * Type for a successful response without metadata from the API
 */
type SuccessBaseResponse<Content> = BaseResponse & {
  content: Content;
};

/**
 * Type for a successful response with metadata from the API
 */
type SuccessMetaResponse<Content, Meta> = SuccessBaseResponse<Content> & {
  meta: Meta;
};

/**
 * Type for a successful response from the API
 */
export type SuccessResponse<Content, Meta = undefined> = Meta extends undefined
  ? SuccessBaseResponse<Content>
  : SuccessMetaResponse<Content, Meta>;

/**
 * Validation for an error response from the API
 */
export const ErrorResponse = z.object({
  ...BaseResponse.shape,
  error: z
    .object({
      cause: z.any().optional(),
      message: z.string(),
      stack: z.array(z.string()).optional(),
    })
    .describe('Error details'),
});

/**
 * Type for an error response from the API
 */
export type ErrorResponse = z.infer<typeof ErrorResponse>;

export const PaginationMeta = z.object({
  count: z.int().min(0).describe('Count of items requested'),

  page: z.int().min(1).describe('The page requested'),

  total: z.int().min(0).describe('The total count of items present'),
});

export type PaginationMeta = z.infer<typeof PaginationMeta>;

/**
 * Build validation for a successful response with or without metadata from the API
 *
 * @param content - The validation for the content of the response
 * @param meta - The validation for the metadata of the response
 *
 * @returns The validation
 */
export function describeSuccess<Content, Meta = undefined>(
  content: z.ZodType<Content>,
  meta?: z.ZodType<Meta>
):
  | z.ZodType<SuccessResponse<Content>>
  | z.ZodType<SuccessResponse<Content, Meta>> {
  if (meta) {
    return z.object({ ...BaseResponse.shape, content, meta });
  }
  return z.object({ ...BaseResponse.shape, content });
}

/**
 * Describe errors responses that the route can send
 *
 * @param errors - List of error codes that route can send
 *
 * @returns Validation
 */
export const describeErrors = (
  errors: StatusCodes[]
): Record<StatusCodes, typeof ErrorResponse> =>
  // oxlint-disable-next-line no-unsafe-type-assertion
  Object.fromEntries(
    errors.map((code) => [code, ErrorResponse.describe(getReasonPhrase(code))])
  ) as Record<StatusCodes, typeof ErrorResponse>;

/**
 * Build a successful response from with or without metadata the API
 *
 * @param reply - The original reply
 * @param content - The content of the response
 * @param meta - The metadata about the response
 *
 * @returns The response that will be sent to clients
 */
export function buildResponse<Content, Meta = undefined>(
  reply: MinimalReply,
  content: Content,
  meta?: Meta
): SuccessResponse<Content, Meta>;
/**
 * Build a response with an error from the API
 *
 * @param reply - The original reply
 * @param error - The error of the response
 *
 * @returns The response that will be sent to clients
 */
export function buildResponse(reply: MinimalReply, error: Error): ErrorResponse;
/**
 * Build a response from the API
 *
 * @param reply - The original reply
 * @param content - The content or the error of the response
 * @param meta - The metadata about the response
 *
 * @returns The response that will be sent to clients
 */
export function buildResponse<Content, Meta = undefined>(
  reply: MinimalReply,
  content: Content | Error,
  meta?: Meta
): SuccessResponse<Content, Meta> | ErrorResponse {
  if (content instanceof Error) {
    return {
      ...buildBaseResponse(reply),
      error: {
        cause: content.cause,
        message: content.message,
        stack: content.stack?.split('\n'),
      },
    };
  }
  // oxlint-disable-next-line no-unsafe-type-assertion
  return {
    ...buildBaseResponse(reply),
    content,
    meta,
  } as SuccessResponse<Content, Meta>;
}

/**
 * Validation for an empty response
 */
export const EmptyResponse = z.null().describe('Success response');

/**
 * Type for an empty response
 */
export type EmptyResponse = z.infer<typeof EmptyResponse>;
