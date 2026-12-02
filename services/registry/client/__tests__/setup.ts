import type { ofetch } from 'ofetch';
import { vi } from 'vitest';
import { config } from 'vitest-browser-vue';

import i18n from '@/plugins/i18n.ts';
import { colada, coladaOptions } from '@/plugins/pinia-colada.ts';
import pinia from '@/plugins/pinia.ts';
import vuetify from '@/plugins/vuetify.ts';

config.global.plugins = [pinia, [colada, coladaOptions], i18n, vuetify];

config.global.stubs = {
  transition: false,
  'transition-group': false,
};

// @ts-expect-error - Mocking ofetch
vi.mock(import('ofetch'), async (originalImport) => {
  const originalModule = await originalImport();
  return {
    FetchError: originalModule.FetchError,
    ofetch: vi.fn<typeof ofetch>(),
  };
});
