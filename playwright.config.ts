import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env.js';

// axe inspects the DOM, which is the same in every engine, so one browser avoids extra load.
const CHROMIUM_ONLY = /a11y\//;

export default defineConfig({
  testDir: './tests',
  outputDir: './reports/artifacts',
  fullyParallel: true,
  forbidOnly: env.isCI,
  // No local retries, so flakiness stays visible while developing.
  retries: env.isCI ? 2 : 0,
  // The application under test is a shared public site: keep the load low.
  workers: 2,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: { animations: 'disabled', maxDiffPixels: 20 },
  },
  snapshotPathTemplate: '{testDir}/visual/__screenshots__/{projectName}-{platform}/{arg}{ext}',
  // In CI each browser writes a blob report; `report:merge` turns them into HTML and JUnit.
  reporter: env.isCI
    ? [
        ['list'],
        ['github'],
        ['blob', { outputDir: 'reports/blob', fileName: `report-${env.blobName}.zip` }],
      ]
    : [
        ['list'],
        ['html', { outputFolder: 'reports/html', open: 'never' }],
        ['junit', { outputFile: 'reports/junit/results.xml' }],
      ],
  use: {
    baseURL: env.baseUrl,
    testIdAttribute: 'data-qa',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'preflight', testMatch: /.*\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, dependencies: ['preflight'] },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testIgnore: CHROMIUM_ONLY,
      dependencies: ['preflight'],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testIgnore: CHROMIUM_ONLY,
      dependencies: ['preflight'],
    },
  ],
});
