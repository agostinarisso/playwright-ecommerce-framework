import { expect, test } from '../../fixtures/index.js';

test(
  'TC01 a visitor registers, logs out, logs in again and deletes the account',
  { tag: ['@smoke', '@auth'] },
  async ({ page, header, loginPage, signupPage, accountStatusPage, accountApi, newUser }) => {
    await test.step('register a new account', async () => {
      await loginPage.goto();
      await loginPage.startSignup(newUser);
      await signupPage.createAccount(newUser);

      await expect(accountStatusPage.accountCreated).toHaveText('Account Created!');
      await accountStatusPage.continue();
      await expect(header.loggedInAs).toContainText(newUser.name);
    });

    await test.step('log out and confirm the session is closed', async () => {
      await header.logout();

      await expect(page).toHaveURL(/\/login$/);
      await page.reload();
      await expect(header.signupLoginLink).toBeVisible();
      await expect(header.loggedInAs).toBeHidden();
    });

    await test.step('log in with the same credentials', async () => {
      await loginPage.login(newUser.email, newUser.password);

      await expect(header.loggedInAs).toContainText(newUser.name);
    });

    await test.step('delete the account', async () => {
      await header.deleteAccount();

      await expect(accountStatusPage.accountDeleted).toHaveText('Account Deleted!');
      expect(await accountApi.accountExists(newUser.email)).toBe(false);
    });
  },
);
