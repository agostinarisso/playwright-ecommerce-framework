import { expect, test } from '../../fixtures/index.js';
import searchData from '../../testdata/search.json' with { type: 'json' };
import { parsePrice } from '../../utils/price.js';

test.describe('TC03 product search and cart', { tag: ['@cart'] }, () => {
  test.beforeEach(async ({ productsPage }) => {
    await productsPage.goto();
  });

  for (const { scenario, term, expectedProduct } of searchData.withMatches) {
    test(`search by ${scenario}`, async ({ productsPage }) => {
      await productsPage.search(term);

      await expect(productsPage.sectionTitle).toHaveText('Searched Products');
      await expect(productsPage.productCard(expectedProduct)).toBeVisible();
    });
  }

  for (const { scenario, term } of searchData.withoutMatches) {
    test(`search by ${scenario} returns no products`, async ({ productsPage }) => {
      await productsPage.search(term);

      await expect(productsPage.sectionTitle).toHaveText('Searched Products');
      await expect(productsPage.productCards).toHaveCount(0);
    });
  }

  test(
    'add products from search results, then remove them',
    { tag: '@smoke' },
    async ({ productsPage, cartPage }) => {
      await test.step('add one product twice and another once', async () => {
        await productsPage.search('tshirt');
        await productsPage.addToCart('Men Tshirt');
        await productsPage.cartModal.continueShoppingButton.click();
        await expect(productsPage.cartModal.root).toBeHidden();
        await productsPage.addToCart('Men Tshirt');
        await productsPage.cartModal.continueShoppingButton.click();
        await expect(productsPage.cartModal.root).toBeHidden();

        await productsPage.goto();
        await productsPage.addToCart('Blue Top');
        await productsPage.cartModal.viewCartLink.click();
      });

      await test.step('verify quantities and line totals', async () => {
        await expect(cartPage.rows).toHaveCount(2);

        for (const [name, quantity] of [
          ['Men Tshirt', 2],
          ['Blue Top', 1],
        ] as const) {
          const line = cartPage.line(name);
          await expect(line.quantity).toHaveText(String(quantity));
          const unitPrice = parsePrice(await line.price.innerText());
          await expect(line.total).toHaveText(`Rs. ${unitPrice * quantity}`);
        }
      });

      await test.step('remove products until the cart is empty', async () => {
        await cartPage.remove('Men Tshirt');
        await expect(cartPage.line('Men Tshirt').row).toHaveCount(0);
        await expect(cartPage.rows).toHaveCount(1);

        await cartPage.remove('Blue Top');
        await expect(cartPage.emptyMessage).toBeVisible();

        await cartPage.goto();
        await expect(cartPage.emptyMessage).toBeVisible();
      });
    },
  );
});
