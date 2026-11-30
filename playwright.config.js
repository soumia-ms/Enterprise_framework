import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

const currentEnv = (process.env.ENV || process.env.TEST_ENV || 'qa').toLowerCase();
const envPrefix = currentEnv.toUpperCase();
const allureResultsDir = path.resolve(
  process.cwd(),
  process.env.ALLURE_RESULTS_DIR || 'allure-results',
  currentEnv,
);

const envFilePath = path.resolve(process.cwd(), `.env.${currentEnv}`);
if (fs.existsSync(envFilePath)) {
  dotenv.config({ path: envFilePath });
}

const targetBaseUrl = process.env[`${envPrefix}_BASE_URL`] || process.env.BASE_URL;

if (!targetBaseUrl) {
  throw new Error(
    `Missing BASE_URL: Ensure ${envPrefix}_BASE_URL is set in your .env.${currentEnv} file`,
  );
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 45000,
  expect: {
    timeout: 10000,
  },
  globalTeardown: './utils/global-teardown.js',
  reporter: [
    // 1. Separate HTML reports
    ['html', { open: 'never', outputFolder: `playwright-report/${currentEnv}` }],
    // 2. Separate Allure results
    [
      'allure-playwright',
      {
        resultsDir: allureResultsDir,
      },
    ],
    // 3. Separate Blob folders (prevents PROD from wiping QA's blob)
    [
      'blob',
      {
        outputDir: path.resolve(process.cwd(), 'blob-report', currentEnv),
      },
    ],
    // 4. Environment summary for the combined report landing page
    [
      './utils/environment-summary-reporter.js',
      {
        outputFile: path.resolve(
          process.cwd(),
          'playwright-report',
          'summaries',
          `${currentEnv}.json`,
        ),
      },
    ],
  ],
  use: {
    baseURL: targetBaseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15000,
    navigationTimeout: 30000,
    acceptDownloads: true,
  },
  projects: [
    {
      name: envPrefix,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
