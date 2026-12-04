import { vi } from 'vitest';
import { mockDeep } from 'vitest-mock-extended';

import type * as original from '..';
import type { ISyncRemote } from '../source/types';

export const mockedRemote = mockDeep<ISyncRemote>();

export const mockedSyncModel = mockDeep<original.SyncModel>();

export const SyncModel = vi.fn<typeof original.SyncModel>(
  // @ts-expect-error - Remote is protected
  class MockedModel {
    protected remote = Promise.resolve(mockedRemote);

    start = mockedSyncModel.start;
  }
);
