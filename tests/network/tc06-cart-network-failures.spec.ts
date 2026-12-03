import { expect, test } from '../../fixtures/index.js';
import { appears } from '../../utils/appears.js';
import {
  ADD_TO_CART,
  DELETE_CART,
  answerWith,
  dropConnection,
  holdRequests,
} from '../../utils/network-mocks.js';

const PRODUCT = 'Blue Top';

test.describe('TC06 cart behaviour under mocked network conditions', { tag: ['@network'] }, () => {
  test.beforeEach(async ({ productsPage }) => {
    await productsPage.goto();
  });

  const failures = [
    { scenario: 'the server answers 500', arrange: answerWith, status: 500 },
    { scenario: 'the server answers 503', arrange: answerWith, status: 503 },
  ] as const;

  for (const { scenario, arrange, status } of failures) {
    test(`adding a product is not confirmed when ${scenario}`, async ({
      page,
      productsPage,
      cartPage,
    }) => {
      await arrange(page, ADD_TO_CART, status);
      const response = page.waitForResponse(ADD_TO_CART);

      await productsPage.addToCart(PRODUCT);

      expect((await response).status()).toBe(status);
      expect(await appears(productsPage.cartModal.root, 3_000)).toBe(false);
      await cartPage.goto();
      await expect(cartPage.emptyMessage).toBeVisible();
    });
  }

  test('adding a product is not confirmed when the connection drops', async ({
    page,
    productsPage,
    cartPage,
  }) => {
    await dropConnection(page, ADD_TO_CART);
    const failed = page.waitForEvent('requestfailed', (request) =>
      request.url().includes('/add_to_cart/'),
    );

    await productsPage.addToCart(PRODUCT);

    await failed;
    expect(await appears(productsPage.cartModal.root, 3_000)).toBe(false);
    await cartPage.goto();
    await expect(cartPage.emptyMessage).toBeVisible();
  });

  test('the confirmation waits for a slow server', async ({ page, productsPage }) => {
    const server = await holdRequests(page, ADD_TO_CART);
    const requested = page.waitForRequest(ADD_TO_CART);

    await productsPage.addToCart(PRODUCT);
    await requested;
    await expect(productsPage.cartModal.root).toBeHidden();

    await server.release();

    await expect(productsPage.cartModal.root).toBeVisible();
  });

  test('a stubbed success shows the confirmation without touching the server cart', async ({
    page,
    productsPage,
    cartPage,
  }) => {
    await answerWith(page, ADD_TO_CART, 200);

    await productsPage.addToCart(PRODUCT);

    await expect(productsPage.cartModal.root).toBeVisible();
    await cartPage.goto();
    await expect(cartPage.emptyMessage).toBeVisible();
  });

  test('a product stays in the cart when its removal fails', async ({
    page,
    productsPage,
    cartPage,
  }) => {
    await productsPage.addToCart(PRODUCT);
    await expect(productsPage.cartModal.root).toBeVisible();
    await cartPage.goto();
    await answerWith(page, DELETE_CART, 500);
    const response = page.waitForResponse(DELETE_CART);

    await cartPage.remove(PRODUCT);

    expect((await response).status()).toBe(500);
    await expect(cartPage.line(PRODUCT).row).toBeVisible();
    await page.reload();
    await expect(cartPage.line(PRODUCT).row).toBeVisible();
  });

  test(
    'the user is told that adding a product failed',
    { tag: '@known-defect' },
    async ({ page, productsPage }) => {
      await answerWith(page, ADD_TO_CART, 500);
      const response = page.waitForResponse(ADD_TO_CART);

      await productsPage.addToCart(PRODUCT);
      expect((await response).status()).toBe(500);

      test.fail(true, 'BUG-05: a failed cart request gives the user no feedback');
      const errorNotice = page
        .getByRole('alert')
        .or(page.getByText(/something went wrong|could not|failed|try again/i));
      expect(await appears(errorNotice.first(), 5_000), 'an error notice is expected').toBe(true);
    },
  );
});
