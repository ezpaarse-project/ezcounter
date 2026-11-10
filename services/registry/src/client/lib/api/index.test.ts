import { FetchError, ofetch } from 'ofetch';
import { describe, expect, it, vi } from 'vitest';

import type { ErrorResponse } from '~/routes/v1/shared/responses.ts';

import { $fetch } from './index.ts';

describe('api wrapper', () => {
  it('should call ofetch with baseURL', async () => {
    expect.assertions(1);

    await $fetch('/');

    expect(ofetch).toHaveBeenCalledWith('/', {
      baseURL: '/api/v1',
    });
  });

  it('should handle unknown errors', async () => {
    expect.assertions(1);

    const error = 'weird error';

    vi.mocked(ofetch).mockRejectedValueOnce(error);

    const promise = $fetch('/');

    await expect(promise).rejects.toThrow(
      new Error('Something wrong happened', { cause: error })
    );
  });

  it('should handle generic errors', async () => {
    expect.assertions(1);

    const error = new Error('native error');

    vi.mocked(ofetch).mockRejectedValueOnce(error);

    const promise = $fetch('/');

    await expect(promise).rejects.toThrow(error);
  });

  it('should handle fetch errors', async () => {
    expect.assertions(1);

    const error = new FetchError('500 error');

    vi.mocked(ofetch).mockRejectedValueOnce(error);

    const promise = $fetch('/');

    await expect(promise).rejects.toThrow(error);
  });

  it('should handle fetch errors from server', async () => {
    expect.assertions(1);

    const error = new FetchError('500 error');
    error.data = {
      apiVersion: 0,
      error: { message: 'Message from server' },
      status: { code: 500, message: '' },
    } satisfies ErrorResponse;

    vi.mocked(ofetch).mockRejectedValueOnce(error);

    const promise = $fetch('/');

    await expect(promise).rejects.toThrow('Message from server');
  });
});
