// oxlint-disable-next-line import/no-nodejs-modules
import { resolve } from 'node:path';

import i18n from '@intlify/unplugin-vue-i18n/vite';
import vue from '@vitejs/plugin-vue';
import { playwright } from '@vitest/browser-playwright';
import fonts from 'unplugin-fonts/vite';
import vuetify from 'vite-plugin-vuetify';
import { defineConfig } from 'vitest/config';
import router from 'vue-router/vite';

// Vite is only used for the client
export default defineConfig({
  base: './',

  build: {
    outDir: 'dist/',
  },

  plugins: [
    router({
      dts: '.vite/routes.d.ts',
      root: import.meta.dirname,
      routesFolder: ['src/pages/'],
    }),

    i18n({
      include: resolve(import.meta.dirname, 'src/locales/**'),
    }),

    fonts({
      fontsource: {
        families: [
          {
            name: 'Roboto',
            styles: ['normal', 'italic'],
            // oxlint-disable-next-line no-magic-numbers
            weights: [100, 300, 400, 500, 700, 900],
          },
        ],
      },
    }),

    vue(),

    vuetify(),
  ],

  resolve: {
    tsconfigPaths: true,
  },

  root: import.meta.dirname,

  server: {
    proxy: {
      '/api': 'http://localhost:8083/',
    },
  },

  test: {
    browser: {
      enabled: true,
      headless: true,
      instances: [
        { browser: 'chromium' },
        { browser: 'firefox' },
        { browser: 'webkit' },
      ],
      provider: playwright(),
    },
    setupFiles: ['vitest-browser-vue', './__tests__/setup.ts'],
  },
});
