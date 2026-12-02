import { vi } from 'vitest';
import { mockDeep } from 'vitest-mock-extended';

import { RemoteModel } from '~/models/remote-model';

import type * as original from '..';

export const mockedRegistryModel = mockDeep<original.RegistryModel>();

export const RegistryModel = vi.fn<typeof original.RegistryModel>(
  class MockedModel extends RemoteModel {
    constructor() {
      super({});
    }

    findInfo = mockedRegistryModel.findInfo;
    findOneHost = mockedRegistryModel.findOneHost;
    findOneRelease = mockedRegistryModel.findOneRelease;
    findAllReports = mockedRegistryModel.findAllReports;
    fetchSupportedReports = mockedRegistryModel.fetchSupportedReports;
  }
);
