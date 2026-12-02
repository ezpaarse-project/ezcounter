import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },

  test: {
    clearMocks: true,
    exclude: ['**/node_modules/**', '**/.git/**', '**/client/**'],
    setupFiles: ['./__tests__/setup.ts'],
  },
});
