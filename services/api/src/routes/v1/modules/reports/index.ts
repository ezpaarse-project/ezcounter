import { Readable } from 'node:stream';

import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import multipart from '@fastify/multipart';
import { StatusCodes } from 'http-status-codes';

import { z } from '@ezcounter/dto';
import { DataHostReport } from '@ezcounter/dto/models/datahost-report';
import { HarvestRequestContent } from '@ezcounter/dto/queues';
import { ReportValidationResult } from '@ezcounter/dto/report';
import {
  AuthCheckOptions,
  AuthCheckResponse,
} from '@ezcounter/dto/rpc/auth-check';

import { RegistryModel } from '~/models/registry';

import {
  buildResponse,
  describeErrors,
  describeSuccess,
} from '~/routes/v1/shared/responses';
import { checkDataHostAuth } from '~/rpc/data-host/auth/check';
import { validateCOUNTERReport } from '~/rpc/report/validate';

// Registering validation route in it's own plugin as it needs multipart
const validationRoute: FastifyPluginAsyncZod = async (fastify) => {
  await fastify.register(multipart, { attachFieldsToBody: true });

  fastify.route({
    config: {
      multipartOptions: {
        limits: {
          // 1 GB
          fileSize: 1_000_000_000,
        },
      },
    },
    handler: async (request, reply) => {
      const { report: file, release, reportId } = request.body;

      const stream =
        file instanceof File
          ? Readable.fromWeb(file.stream())
          : Readable.from(Buffer.from(JSON.stringify(file)));

      const result = await validateCOUNTERReport(stream, { release, reportId });

      return buildResponse(reply, result);
    },
    method: 'POST',
    preValidation: async (request) => {
      // Parse request body into JSON if FormData is used
      if (request.isMultipart()) {
        const formData = await request.formData();
        request.setDecorator('body', Object.fromEntries(formData.entries()));
      }
    },
    schema: {
      body: z.object({
        release: z.literal(['5', '5.1']).describe('COUNTER release to use'),
        report: z.union([z.json(), z.file()]).describe('Report file'),
        reportId: z.string().toLowerCase().describe('Report ID to expect'),
      }),
      consumes: ['multipart/form-data', 'application/json'],
      response: {
        ...describeErrors([
          StatusCodes.BAD_REQUEST,
          StatusCodes.NOT_FOUND,
          StatusCodes.INTERNAL_SERVER_ERROR,
        ]),
        [StatusCodes.OK]: describeSuccess(ReportValidationResult),
      },
      summary: 'Tries to validate body as a COUNTER report',
      tags: ['reports'],
    },
    url: '/_validate',
  });
};

// Routes of the module
export const routes: FastifyPluginAsyncZod = async (fastify) => {
  await fastify.register(validationRoute);

  fastify.route({
    handler: async (request, reply) => {
      const options = request.body;

      const registry = new RegistryModel();
      const [dataHost, release] = await Promise.all([
        registry.findOneHost(options.dataHost.id),
        registry.findOneRelease(options.dataHost.id, options.release),
      ]);

      return buildResponse(
        reply,
        await checkDataHostAuth({
          ...options,
          dataHost: {
            ...options.dataHost,
            baseURL: release.baseURL,
            paramsSeparator: release.paramsSeparator,
            periodFormat: release.periodFormat,
          },
          report: {
            ...options.report,
            params: {
              ...dataHost.params,
              ...release.params,
              ...options.report.params,
            },
          },
        })
      );
    },
    method: 'POST',
    schema: {
      body: z.object({
        ...AuthCheckOptions.shape,
        dataHost: HarvestRequestContent.shape.download.shape.dataHost,
      }),
      response: {
        ...describeErrors([
          StatusCodes.BAD_REQUEST,
          StatusCodes.NOT_FOUND,
          StatusCodes.INTERNAL_SERVER_ERROR,
        ]),
        [StatusCodes.OK]: describeSuccess(AuthCheckResponse),
      },
      summary:
        'Check auth credentials for a given report using a registered release and a registered data host',
      tags: ['reports'],
    },
    url: '/_check-auth',
  });

  fastify.route({
    handler: async (request, reply) => {
      const options = request.body;

      const registry = new RegistryModel();
      const [dataHost, release] = await Promise.all([
        registry.findOneHost(options.dataHost.id),
        registry.findOneRelease(options.dataHost.id, options.release),
      ]);

      return buildResponse(
        reply,
        await registry.fetchSupportedReports(
          dataHost,
          release,
          options.dataHost.auth
        )
      );
    },
    method: 'POST',
    schema: {
      body: z.object({
        dataHost: HarvestRequestContent.shape.download.shape.dataHost,
        release: z.literal(['5', '5.1']).describe('COUNTER release to use'),
      }),
      response: {
        ...describeErrors([
          StatusCodes.BAD_REQUEST,
          StatusCodes.NOT_FOUND,
          StatusCodes.INTERNAL_SERVER_ERROR,
        ]),
        [StatusCodes.OK]: describeSuccess(z.array(DataHostReport)),
      },
      summary:
        'Fetch reports of a registered data host for a registered release, use both host and registry data',
      tags: ['report'],
    },
    url: '/_remote',
  });
};

// Router of the module (routes + sub-modules)
export const router: FastifyPluginAsyncZod = async (fastify) => {
  await routes(fastify, {});
};
