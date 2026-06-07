import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import path from 'path';

// Load environment-specific .env file
dotenv.config({ path: path.resolve(__dirname, `.env.${process.env.ENV || 'dev'}`) });
dotenv.config({ path: path.resolve(__dirname, '.env') }); // fallback

export default defineConfig({
  // ── Test discovery ──────────────────────────────────────────────────────
  testDir: './tests',
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],

  // ── Parallelism ──────────────────────────────────────────────────────────
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,

  // ── Retries ───────────────────────────────────────────────────────────────
  retries: process.env.CI ? 2 : 0,

  // ── Timeouts ──────────────────────────────────────────────────────────────
  timeout: 60_000,
  expect: { timeout: 10_000 },

  // ── Reporters ─────────────────────────────────────────────────────────────
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['json', { outputFile: 'reports/json/results.json' }],
  ],

  // ── Global setup/teardown ─────────────────────────────────────────────────
  // globalSetup: './src/fixtures/global-setup.ts',
  // globalTeardown: './src/fixtures/global-teardown.ts',

  // ── Shared test settings ──────────────────────────────────────────────────
  use: {
    baseURL: process.env.BASE_URL || 'https://example.com',
    headless: true,
    viewport: { width: 1280, height: 720 },
    ignoreHTTPSErrors: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    // storageState: './src/fixtures/auth-state.json', // Uncomment after global-setup saves it
  },

  // ── Projects (browsers) ───────────────────────────────────────────────────
  projects: [
    // ---- Setup project (shared auth) ----
    // { name: 'setup', testMatch: /global\.setup\.ts/ },

    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    // ── Mobile viewports ──────────────────────────────────────────────────
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 14'] },
    },
  ],

  // ── Artifacts ─────────────────────────────────────────────────────────────
  outputDir: 'test-results',
  snapshotDir: 'src/snapshots',
});
