import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// E2E_ADMIN_EMAIL / E2E_STAFF_EMAIL and the Clerk keys, for every test worker.
if (existsSync('.env')) process.loadEnvFile('.env');

/**
 * E2E against the real local backend (API + Reverb must be running) and the Clerk dev instance.
 * Needs E2E_ADMIN_EMAIL and E2E_STAFF_EMAIL in .env (see .env.example). Never point it at production:
 * the tests create captains, customers and orders.
 */
const baseURL = 'http://localhost:3000';

// `npm run test:e2e:watch` (--headed): real Chrome, slowed down so a person can follow each step.
// The flag is copied to the env so the test workers (which re-read this file) see it too.
const watch = process.argv.includes('--headed') || process.env.E2E_WATCH === '1';
if (watch) process.env.E2E_WATCH = '1';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: watch ? 180_000 : 60_000,
  expect: { timeout: 15_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    locale: 'ar',
    timezoneId: 'Asia/Damascus',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    ...(watch && { channel: 'chrome', launchOptions: { slowMo: 700 } }),
  },
  projects: [
    { name: 'setup', testMatch: /global\.setup\.ts/ },
    {
      name: 'signed-out',
      testMatch: /auth\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    {
      name: 'admin',
      testMatch: /\.spec\.ts$/,
      testIgnore: /(auth|permissions)\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'], storageState: 'tests/e2e/.auth/admin.json' },
      dependencies: ['setup'],
    },
    {
      name: 'staff',
      testMatch: /permissions\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], storageState: 'tests/e2e/.auth/staff.json' },
      dependencies: ['setup'],
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
