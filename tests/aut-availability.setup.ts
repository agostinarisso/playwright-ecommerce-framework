import { expect, test as setup } from '@playwright/test';

// Preflight, not a test case: fails fast with a clear reason when the site is down,
// instead of letting every test time out.
setup('application under test is reachable', async ({ page }) => {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });

  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle('Automation Exercise');
});
