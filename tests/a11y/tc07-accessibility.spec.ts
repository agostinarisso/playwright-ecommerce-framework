import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/index.js';
import baseline from '../../testdata/a11y-baseline.json' with { type: 'json' };
import { findBlockingViolations } from '../../utils/accessibility.js';

type PageName = keyof typeof baseline;

/** Fails only on serious or critical rules that are not already recorded for that page. */
async function expectNoNewViolations(page: Page, name: PageName): Promise<void> {
  await page.waitForLoadState('load');
  const violations = await findBlockingViolations(page, test.info());
  const known: string[] = baseline[name];
  const unexpected = violations.filter((violation) => !known.includes(violation.id));

  expect(unexpected, `new accessibility violations on ${name}`).toEqual([]);
}

test.describe('TC07 accessibility (WCAG 2.1 A/AA)', { tag: ['@a11y'] }, () => {
  test('home page', async ({ page }) => {
    await page.goto('/');
    await expectNoNewViolations(page, 'home');
  });

  test('login page', async ({ page, loginPage }) => {
    await loginPage.goto();
    await expectNoNewViolations(page, 'login');
  });

  test('products page', async ({ page, productsPage }) => {
    await productsPage.goto();
    await expectNoNewViolations(page, 'products');
  });

  test('checkout page', async ({ page, loggedInUser, productsPage, checkoutPage }) => {
    await productsPage.goto();
    await productsPage.addToCart('Blue Top');
    await expect(productsPage.cartModal.root).toBeVisible();
    await checkoutPage.goto();
    await expect(checkoutPage.deliveryAddress).toContainText(loggedInUser.address1);

    await expectNoNewViolations(page, 'checkout');
  });
});
