import { expect, test } from '../../fixtures/index.js';

test.describe('TC08 visual regression', { tag: ['@visual'] }, () => {
  // Rendering differs between operating systems, so baselines exist only for Linux:
  // the CI runner and the official Playwright container (`npm run test:visual`).
  // eslint-disable-next-line playwright/no-skipped-test
  test.skip(process.platform !== 'linux', 'Visual baselines are Linux only: npm run test:visual');

  test('header navigation', async ({ page }) => {
    await page.goto('/login');

    await expect(page.locator('#header')).toHaveScreenshot('header.png');
  });

  test('login and signup forms', async ({ page, loginPage }) => {
    await loginPage.goto();

    await expect(page.locator('#form')).toHaveScreenshot('login-forms.png');
  });

  test('contact us form', async ({ page, contactPage }) => {
    await contactPage.goto();

    await expect(page.locator('#contact-us-form')).toHaveScreenshot('contact-form.png');
  });

  test('empty cart', async ({ page, cartPage }) => {
    await cartPage.goto();
    await expect(cartPage.emptyMessage).toBeVisible();

    await expect(page.locator('#cart_items')).toHaveScreenshot('empty-cart.png');
  });

  test('product information', async ({ page }) => {
    await page.goto('/product_details/1');

    const details = page.locator('.product-details');
    await expect(details.getByRole('heading', { name: 'Blue Top' })).toBeVisible();
    // The picture is served by the application and is content, not layout.
    await expect(details).toHaveScreenshot('product-details.png', {
      mask: [details.locator('.view-product img')],
    });
  });
});
