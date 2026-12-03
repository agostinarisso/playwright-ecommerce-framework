import { expect, test as base } from '@playwright/test';
import { AccountStatusPage } from '../pages/account-status-page.js';
import { CartPage } from '../pages/cart-page.js';
import { CheckoutPage } from '../pages/checkout-page.js';
import { Header } from '../pages/components/header.js';
import { ContactPage } from '../pages/contact-page.js';
import { LoginPage } from '../pages/login-page.js';
import { OrderConfirmationPage } from '../pages/order-confirmation-page.js';
import { PaymentPage } from '../pages/payment-page.js';
import { ProductsPage } from '../pages/products-page.js';
import { SignupPage } from '../pages/signup-page.js';
import type { User } from '../testdata/types.js';
import { AccountApi } from '../utils/account-api.js';
import { blockAds } from '../utils/block-ads.js';
import { reportServerErrors } from '../utils/report-server-errors.js';
import { buildUser } from '../utils/user-factory.js';

interface Fixtures {
  header: Header;
  loginPage: LoginPage;
  signupPage: SignupPage;
  accountStatusPage: AccountStatusPage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
  orderConfirmationPage: OrderConfirmationPage;
  contactPage: ContactPage;
  accountApi: AccountApi;
  /** Data for an account that does not exist yet; deleted afterwards if the test created it. */
  newUser: User;
  /** An account already created through the API, deleted afterwards. */
  registeredUser: User;
  /** A registered account with an open session in the current page. */
  loggedInUser: User;
}

export const test = base.extend<Fixtures>({
  context: async ({ context }, use, testInfo) => {
    reportServerErrors(context, testInfo);
    await blockAds(context);
    await use(context);
  },

  header: async ({ page }, use) => use(new Header(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  accountStatusPage: async ({ page }, use) => use(new AccountStatusPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  paymentPage: async ({ page }, use) => use(new PaymentPage(page)),
  orderConfirmationPage: async ({ page }, use) => use(new OrderConfirmationPage(page)),
  contactPage: async ({ page }, use) => use(new ContactPage(page)),

  accountApi: async ({ request }, use) => use(new AccountApi(request)),

  // Code after `use` is the teardown: it runs even when the test fails.
  newUser: async ({ accountApi }, use) => {
    const user = buildUser();
    await use(user);
    await accountApi.deleteAccountIfExists(user);
  },

  registeredUser: async ({ accountApi, newUser }, use) => {
    await accountApi.createAccount(newUser);
    await use(newUser);
  },

  loggedInUser: async ({ registeredUser, loginPage, header }, use) => {
    await loginPage.goto();
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(header.loggedInAs).toContainText(registeredUser.name);
    await use(registeredUser);
  },
});

export { expect } from '@playwright/test';
