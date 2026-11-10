import { ofetch } from 'ofetch';
import { describe, expect, it, vi } from 'vitest';

import type { DataHost } from '~/models/datahost/dto';

import type {
  PaginationMeta,
  SuccessResponse,
} from '~/routes/v1/shared/responses';

import { render } from '@/__tests__/render.ts';

import Page from './datahosts.vue';

const datahosts: DataHost[] = [
  {
    _appliedChanges: [],
    createdAt: new Date(),
    id: 'id',
    local: true,
    name: 'Test Host',
    params: {},
    updatedAt: null,
  },
];

describe('datahosts page', () => {
  it('should fetch and show data', async () => {
    expect.assertions(1);

    vi.mocked(ofetch).mockResolvedValue({
      apiVersion: 0,
      content: datahosts,
      meta: { count: datahosts.length, page: 1, total: datahosts.length },
      status: { code: 200, message: '' },
    } satisfies SuccessResponse<DataHost[], PaginationMeta>);

    const { locator } = await render(Page);

    expect(ofetch).toHaveBeenCalledWith('/datahosts/', expect.anything());
  });
});
