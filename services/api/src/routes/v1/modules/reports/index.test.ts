import { describe, expect, it, vi } from 'vitest';

import type { DataHostReport } from '@ezcounter/dto/models/datahost-report';
import type { ReportValidationResult } from '@ezcounter/dto/report';
import type { AuthCheckResponse } from '@ezcounter/dto/rpc/auth-check';

// oxlint-disable-next-line vitest/no-mocks-import
import { mockedRegistryModel } from '~/models/registry/__mocks__';

import type { ErrorResponse } from '~/routes/v1/shared/responses';
import {
  createTestServer,
  deserializeSuccessResponse,
} from '~/routes/v1/__tests__/http';
import { checkDataHostAuth } from '~/rpc/data-host/auth/check';
import { validateCOUNTERReport } from '~/rpc/report/validate';

import { routes } from '.';

vi.mock(import('~/models/registry'));
vi.mock(import('~/rpc/data-host/auth/check'));
vi.mock(import('~/rpc/report/validate'));

const server = await createTestServer(async (fastify) => {
  fastify.register(routes, {
    prefix: '/reports',
  });
});

describe('post /reports/_validate', () => {
  describe('application/json', () => {
    it('should return validation result', async () => {
      expect.hasAssertions();

      vi.mocked(validateCOUNTERReport).mockResolvedValue({
        header: { errors: [], valid: true },
        items: { errors: [], valid: true },
      });

      const response = await server.inject({
        body: { release: '5.1', report: { Report_ID: 'IR' }, reportId: 'ir' },
        method: 'POST',
        url: '/reports/_validate',
      });

      const { content } =
        deserializeSuccessResponse<ReportValidationResult>(response);

      expect(response).toHaveProperty('statusCode', 200);
      expect(content).toMatchObject({
        header: { errors: [], valid: true },
        items: { errors: [], valid: true },
      });
    });

    it('should return BAD_REQUEST if body is invalid', async () => {
      expect.hasAssertions();

      const response = await server.inject({
        body: { release: '5', reportId: 'pr' },
        method: 'POST',
        url: '/reports/_validate',
      });

      const { error } = response.json<ErrorResponse>();

      expect(response).toHaveProperty('statusCode', 400);
      expect(error).toHaveProperty(
        'message',
        "Request doesn't match the schema"
      );
      expect(error).toHaveProperty('cause.issues.0.message', 'Invalid input');
    });
  });

  describe('multipart/form-data', () => {
    it('should return validation result', async () => {
      expect.hasAssertions();

      const data = new FormData();
      data.set('release', '5.1');
      data.set('report', new Blob(["{ Report_ID: 'IR' }"]));
      data.set('reportId', 'ir');

      vi.mocked(validateCOUNTERReport).mockResolvedValue({
        header: { errors: [], valid: true },
        items: { errors: [], valid: true },
      });

      const response = await server.inject({
        body: data,
        method: 'POST',
        url: '/reports/_validate',
      });

      const { content } =
        deserializeSuccessResponse<ReportValidationResult>(response);

      expect(response).toHaveProperty('statusCode', 200);
      expect(content).toMatchObject({
        header: { errors: [], valid: true },
        items: { errors: [], valid: true },
      });
    });

    it('should return BAD_REQUEST if body is invalid', async () => {
      expect.hasAssertions();

      const data = new FormData();
      data.set('release', '5');
      data.set('reportId', 'pr');

      const response = await server.inject({
        body: data,
        method: 'POST',
        url: '/reports/_validate',
      });

      const { error } = response.json<ErrorResponse>();

      expect(response).toHaveProperty('statusCode', 400);
      expect(error).toHaveProperty(
        'message',
        "Request doesn't match the schema"
      );
      expect(error).toHaveProperty('cause.issues.0.message', 'Invalid input');
    });
  });
});

describe('post /reports/_check-auth', () => {
  it('should return check result', async () => {
    expect.assertions(2);

    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce({
      _appliedChanges: [],
      _availableReleaseIds: ['5'],
      createdAt: new Date(),
      enabled: true,
      id: ':id',
      name: 'Data Host',
      params: {},
      requiredAuth: {},
      sourceURL: null,
      updatedAt: null,
    });

    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce({
      _appliedChanges: [],
      availableSince: null,
      baseURL: 'https://counter.localhost/',
      compliant: true,
      createdAt: new Date(),
      dataHostId: ':id',
      params: {},
      paramsSeparator: '|',
      periodFormat: 'yyyy-MM-dd',
      releaseId: '5',
      supported: true,
      updatedAt: null,
    });

    vi.mocked(checkDataHostAuth).mockResolvedValueOnce({
      errors: [],
      success: true,
    });

    const response = await server.inject({
      body: {
        dataHost: { auth: {}, id: ':id' },
        release: '5',
        report: { id: 'pr' },
      },
      method: 'POST',
      url: '/reports/_check-auth',
    });

    const { content } = deserializeSuccessResponse<AuthCheckResponse>(response);

    expect(response).toHaveProperty('statusCode', 200);
    expect(content).toMatchObject({ errors: [], success: true });
  });

  it('should check credentials', async () => {
    expect.assertions(1);

    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce({
      _appliedChanges: [],
      _availableReleaseIds: ['5'],
      createdAt: new Date(),
      enabled: true,
      id: ':id',
      name: 'Data Host',
      params: {
        param0: 'from host',
        param1: 'from host',
        param2: 'from host',
      },
      requiredAuth: {},
      sourceURL: null,
      updatedAt: null,
    });

    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce({
      _appliedChanges: [],
      availableSince: null,
      baseURL: 'https://counter.localhost/',
      compliant: true,
      createdAt: new Date(),
      dataHostId: ':id',
      params: { param0: 'from release', param1: 'from release' },
      paramsSeparator: '|',
      periodFormat: 'yyyy-MM-dd',
      releaseId: '5',
      supported: true,
      updatedAt: null,
    });

    vi.mocked(checkDataHostAuth).mockResolvedValueOnce({
      errors: [],
      success: true,
    });

    await server.inject({
      body: {
        dataHost: { auth: {}, id: ':id' },
        release: '5',
        report: { id: 'pr', params: { param0: 'from report' } },
      },
      method: 'POST',
      url: '/reports/_check-auth',
    });

    expect(checkDataHostAuth).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        release: '5',
        report: expect.objectContaining({
          id: 'pr',
          params: {
            param0: 'from report',
            param1: 'from release',
            param2: 'from host',
          },
        }),
      })
    );
  });

  it("should return INTERNAL_SERVER_ERROR if data host doesn't exists", async () => {
    expect.assertions(2);

    vi.mocked(mockedRegistryModel.findOneHost).mockRejectedValueOnce(
      new Error('Data host ":id" is not registered')
    );

    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce({
      _appliedChanges: [],
      availableSince: null,
      baseURL: 'https://counter.localhost/',
      compliant: true,
      createdAt: new Date(),
      dataHostId: ':id',
      params: { param0: 'from release', param1: 'from release' },
      paramsSeparator: '|',
      periodFormat: 'yyyy-MM-dd',
      releaseId: '5',
      supported: true,
      updatedAt: null,
    });

    const response = await server.inject({
      body: {
        dataHost: { auth: {}, id: ':id' },
        release: '5',
        report: { id: 'pr', params: {} },
      },
      method: 'POST',
      url: '/reports/_check-auth',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 500);
    expect(error).toHaveProperty(
      'message',
      'Data host ":id" is not registered'
    );
  });

  it('should return INTERNAL_SERVER_ERROR if release is not supported', async () => {
    expect.assertions(2);

    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce({
      _appliedChanges: [],
      _availableReleaseIds: ['5'],
      createdAt: new Date(),
      enabled: true,
      id: ':id',
      name: 'Data Host',
      params: {},
      requiredAuth: {},
      sourceURL: null,
      updatedAt: null,
    });

    vi.mocked(mockedRegistryModel.findOneRelease).mockRejectedValueOnce(
      new Error('Release "5.1" is not registered for data host ":id"')
    );

    const response = await server.inject({
      body: {
        dataHost: { auth: {}, id: ':id' },
        release: '5.1',
        report: { id: 'pr', params: {} },
      },
      method: 'POST',
      url: '/reports/_check-auth',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 500);
    expect(error).toHaveProperty(
      'message',
      'Release "5.1" is not registered for data host ":id"'
    );
  });

  it('should return BAD_REQUEST if body is invalid', async () => {
    expect.assertions(3);

    const response = await server.inject({
      body: {
        report: {},
      },
      method: 'POST',
      url: '/reports/_check-auth',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 400);
    expect(error).toHaveProperty('message', "Request doesn't match the schema");
    expect(error).toHaveProperty(
      'cause.issues.0.message',
      'Invalid input: expected object, received undefined'
    );
  });
});

describe('post /reports/_remote', () => {
  it('should return array of releases supported by data host', async () => {
    expect.assertions(2);

    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce({
      _appliedChanges: [],
      _availableReleaseIds: ['5'],
      createdAt: new Date(),
      enabled: true,
      id: ':id',
      name: 'Data Host',
      params: {
        param0: 'from host',
        param1: 'from host',
        param2: 'from host',
      },
      requiredAuth: {},
      sourceURL: null,
      updatedAt: null,
    });

    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce({
      _appliedChanges: [],
      availableSince: null,
      baseURL: 'https://counter.localhost/',
      compliant: true,
      createdAt: new Date(),
      dataHostId: ':id',
      params: { param0: 'from release', param1: 'from release' },
      paramsSeparator: '|',
      periodFormat: 'yyyy-MM-dd',
      releaseId: '5',
      supported: true,
      updatedAt: null,
    });

    vi.mocked(mockedRegistryModel.fetchSupportedReports).mockResolvedValueOnce(
      []
    );

    const response = await server.inject({
      body: {
        dataHost: {
          auth: {},
          id: ':id',
        },
        release: '5',
      },
      method: 'POST',
      url: '/reports/_remote',
    });

    const { content } = deserializeSuccessResponse<DataHostReport[]>(response);

    expect(response).toHaveProperty('statusCode', 200);
    expect(content).toBeInstanceOf(Array);
  });

  it('should refresh supported data for the release', async () => {
    expect.assertions(1);

    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce({
      _appliedChanges: [],
      _availableReleaseIds: ['5'],
      createdAt: new Date(),
      enabled: true,
      id: ':id',
      name: 'Data Host',
      params: {
        param0: 'from host',
        param1: 'from host',
        param2: 'from host',
      },
      requiredAuth: {},
      sourceURL: null,
      updatedAt: null,
    });

    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce({
      _appliedChanges: [],
      availableSince: null,
      baseURL: 'https://counter.localhost/',
      compliant: true,
      createdAt: new Date(),
      dataHostId: ':id',
      params: { param0: 'from release', param1: 'from release' },
      paramsSeparator: '|',
      periodFormat: 'yyyy-MM-dd',
      releaseId: '5',
      supported: true,
      updatedAt: null,
    });

    vi.mocked(mockedRegistryModel.fetchSupportedReports).mockResolvedValueOnce(
      []
    );

    await server.inject({
      body: {
        dataHost: {
          auth: { customer_id: '1234' },
          id: ':id',
        },
        release: '5',
      },
      method: 'POST',
      url: '/reports/_remote',
    });

    expect(
      mockedRegistryModel.fetchSupportedReports
    ).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ id: ':id' }),
      expect.objectContaining({ releaseId: '5' }),
      { customer_id: '1234' }
    );
  });

  it("should return INTERNAL_SERVER_ERROR if data host doesn't exists", async () => {
    expect.assertions(2);

    vi.mocked(mockedRegistryModel.findOneHost).mockRejectedValueOnce(
      new Error('Data host ":id" is not registered')
    );

    vi.mocked(mockedRegistryModel.findOneRelease).mockResolvedValueOnce({
      _appliedChanges: [],
      availableSince: null,
      baseURL: 'https://counter.localhost/',
      compliant: true,
      createdAt: new Date(),
      dataHostId: ':id',
      params: { param0: 'from release', param1: 'from release' },
      paramsSeparator: '|',
      periodFormat: 'yyyy-MM-dd',
      releaseId: '5',
      supported: true,
      updatedAt: null,
    });

    const response = await server.inject({
      body: {
        dataHost: {
          auth: {},
          id: ':id',
        },
        release: '5',
      },
      method: 'POST',
      url: '/reports/_remote',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 500);
    expect(error).toHaveProperty(
      'message',
      'Data host ":id" is not registered'
    );
  });

  it("should return INTERNAL_SERVER_ERROR if data host doesn't supports release", async () => {
    expect.assertions(2);

    vi.mocked(mockedRegistryModel.findOneHost).mockResolvedValueOnce({
      _appliedChanges: [],
      _availableReleaseIds: ['5'],
      createdAt: new Date(),
      enabled: true,
      id: ':id',
      name: 'Data Host',
      params: {},
      requiredAuth: {},
      sourceURL: null,
      updatedAt: null,
    });

    vi.mocked(mockedRegistryModel.findOneRelease).mockRejectedValueOnce(
      new Error('Release "5.1" is not registered for data host ":id"')
    );

    const response = await server.inject({
      body: {
        dataHost: {
          auth: {},
          id: ':id',
        },
        release: '5',
      },
      method: 'POST',
      url: '/reports/_remote',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 500);
    expect(error).toHaveProperty(
      'message',
      'Release "5.1" is not registered for data host ":id"'
    );
  });

  it('should return BAD_REQUEST if body is invalid', async () => {
    expect.assertions(3);

    const response = await server.inject({
      body: {},
      method: 'POST',
      url: '/reports/_remote',
    });

    const { error } = response.json<ErrorResponse>();

    expect(response).toHaveProperty('statusCode', 400);
    expect(error).toHaveProperty('message', "Request doesn't match the schema");
    expect(error).toHaveProperty(
      'cause.issues.0.message',
      'Invalid input: expected object, received undefined'
    );
  });
});
