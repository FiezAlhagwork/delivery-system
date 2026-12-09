import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Run through `npm test` (scripts/vitest.mjs), which fixes the Windows drive-letter case.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    // Testing Library cleans up after each test only when the test globals exist.
    globals: true,
    include: ['tests/{unit,components}/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    // Damascus formatting must not depend on the machine running the tests.
    env: { TZ: 'UTC' },
  },
});
