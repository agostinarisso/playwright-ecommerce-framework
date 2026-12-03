import { expect, test } from '../../fixtures/index.js';
import payment from '../../testdata/payment.json' with { type: 'json' };
import { appears } from '../../utils/appears.js';
import { parsePrice } from '../../utils/price.js';

const PRODUCTS = ['Blue Top', 'Men Tshirt'];

test.describe('TC04 checkout and order placement', { tag: ['@checkout'] }, () => {
  test(
    'a guest builds a cart, logs in, places an order and downloads the invoice',
    { tag: '@smoke' },
    async ({
      header,
      loginPage,
      productsPage,
      cartPage,
      checkoutPage,
      paymentPage,
      orderConfirmationPage,
      registeredUser: user,
    }) => {
      let expectedTotal = 0;

      await test.step('as a guest, add products and be asked to log in', async () => {
        await productsPage.goto();
        for (const name of PRODUCTS) {
          await productsPage.addToCart(name);
          await productsPage.cartModal.continueShoppingButton.click();
          await expect(productsPage.cartModal.root).toBeHidden();
        }

        await cartPage.goto();
        for (const name of PRODUCTS) {
          expectedTotal += parsePrice(await cartPage.line(name).total.innerText());
        }
        await cartPage.checkout();
        await expect(cartPage.registerLoginLink).toBeVisible();
        await cartPage.registerLoginLink.click();
      });

      await test.step('log in and keep the cart', async () => {
        await loginPage.login(user.email, user.password);
        await expect(header.loggedInAs).toContainText(user.name);

        await cartPage.goto();
        await expect(cartPage.rows).toHaveCount(PRODUCTS.length);
        await cartPage.checkout();
      });

      await test.step('review addresses and order total', async () => {
        for (const address of [checkoutPage.deliveryAddress, checkoutPage.billingAddress]) {
          await expect(address).toContainText(`${user.title}. ${user.firstName} ${user.lastName}`);
          await expect(address).toContainText(user.company);
          await expect(address).toContainText(user.address1);
          await expect(address).toContainText(user.address2);
          await expect(address).toContainText(`${user.city} ${user.state}`);
          await expect(address).toContainText(user.zipcode);
          await expect(address).toContainText(user.country);
          await expect(address).toContainText(user.mobileNumber);
        }
        await expect(checkoutPage.orderRows).toHaveCount(PRODUCTS.length);
        await expect(checkoutPage.totalAmount).toHaveText(`Rs. ${expectedTotal}`);
      });

      await test.step('pay and validate the order', async () => {
        await checkoutPage.comment.fill('Automated order, please ignore.');
        await checkoutPage.placeOrder();
        await paymentPage.pay(payment.valid);

        await expect(orderConfirmationPage.orderPlaced).toHaveText('Order Placed!');
        await expect(orderConfirmationPage.confirmationMessage).toBeVisible();

        const invoice = await orderConfirmationPage.downloadInvoice();
        expect(invoice.fileName).toBe('invoice.txt');
        expect(invoice.content).toContain(`${user.firstName} ${user.lastName}`);
        expect(invoice.content).toMatch(new RegExp(`total purchase amount is ${expectedTotal}\\b`));

        await cartPage.goto();
        await expect(cartPage.emptyMessage).toBeVisible();
      });
    },
  );

  test(
    'payment with invalid card data is rejected',
    { tag: '@known-defect' },
    async ({ loggedInUser, productsPage, paymentPage, orderConfirmationPage }) => {
      await productsPage.goto();
      await productsPage.addToCart('Blue Top');
      await expect(productsPage.cartModal.root).toBeVisible();
      await paymentPage.goto();
      await expect(paymentPage.payButton).toBeVisible();

      await paymentPage.pay({ ...payment.invalid, nameOnCard: loggedInUser.name });

      // Marked here, after the preconditions: a failure before this line is still reported.
      test.fail(true, 'BUG-01: the order is accepted with invalid card data');
      expect(await appears(orderConfirmationPage.orderPlaced), 'no order must be placed').toBe(
        false,
      );
    },
  );

  test(
    'checkout is not offered for an empty cart',
    { tag: '@known-defect' },
    async ({ loggedInUser, header, cartPage, checkoutPage }) => {
      await cartPage.goto();
      await expect(header.loggedInAs).toContainText(loggedInUser.name);
      await expect(cartPage.emptyMessage).toBeVisible();

      await checkoutPage.goto();
      await expect(header.loggedInAs).toBeVisible();

      test.fail(true, 'BUG-02: "Place Order" is offered with an empty cart');
      await expect(checkoutPage.placeOrderLink).toBeHidden();
    },
  );
});
