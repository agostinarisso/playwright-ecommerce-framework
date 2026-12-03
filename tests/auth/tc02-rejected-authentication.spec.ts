import { expect, test } from '../../fixtures/index.js';
import authData from '../../testdata/auth.json' with { type: 'json' };
import type { User } from '../../testdata/types.js';
import { buildUser } from '../../utils/user-factory.js';

function buildAttempt(kind: string, user: User): Pick<User, 'email' | 'password'> {
  switch (kind) {
    case 'wrongPassword':
      return { email: user.email, password: `${user.password}x` };
    case 'unknownEmail':
      return { email: buildUser().email, password: user.password };
    default:
      throw new Error(`Unknown credentials kind in testdata: ${kind}`);
  }
}

test.describe('TC02 authentication is rejected', { tag: ['@auth', '@negative'] }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  for (const { scenario, credentials } of authData.rejectedLogins) {
    test(`login with ${scenario}`, async ({ page, header, loginPage, registeredUser }) => {
      const attempt = buildAttempt(credentials, registeredUser);

      await loginPage.login(attempt.email, attempt.password);

      await expect(loginPage.loginError).toBeVisible();
      await expect(page).toHaveURL(/\/login$/);
      await expect(header.loggedInAs).toBeHidden();
    });
  }

  test('signup with an email that is already registered', async ({ loginPage, registeredUser }) => {
    await loginPage.startSignup(registeredUser);

    await expect(loginPage.signupError).toBeVisible();
  });

  for (const { scenario, email, password, missing } of authData.requiredFields) {
    test(scenario, async ({ page, header, loginPage }) => {
      await loginPage.login(email, password);

      const field = loginPage.requiredField(missing);
      await expect(field).toBeFocused();
      expect(await field.evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(
        true,
      );
      await expect(page).toHaveURL(/\/login$/);
      await expect(header.loggedInAs).toBeHidden();
    });
  }
});
