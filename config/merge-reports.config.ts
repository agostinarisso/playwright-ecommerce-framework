import { defineConfig } from '@playwright/test';

// Combines the per-browser reports of CI into one. Paths are relative to this folder.
export default defineConfig({
  testDir: '../tests',
  reporter: [
    ['html', { outputFolder: '../reports/html', open: 'never' }],
    ['junit', { outputFile: '../reports/junit/results.xml' }],
  ],
});
