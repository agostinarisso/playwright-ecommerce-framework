import type { Page } from '@playwright/test';
import { clickWhenReady } from '../utils/click-when-ready.js';
import type { User } from '../testdata/types.js';

/** Second step of the registration: account and address details. */
export class SignupPage {
  constructor(private readonly page: Page) {}

  async createAccount(user: User): Promise<void> {
    const field = (testId: string) => this.page.getByTestId(testId);

    await this.page.getByRole('radio', { name: `${user.title}.` }).check();
    await field('password').fill(user.password);
    await field('days').selectOption(user.birthDay);
    await field('months').selectOption(user.birthMonth);
    await field('years').selectOption(user.birthYear);
    await field('first_name').fill(user.firstName);
    await field('last_name').fill(user.lastName);
    await field('company').fill(user.company);
    await field('address').fill(user.address1);
    await field('address2').fill(user.address2);
    await field('country').selectOption(user.country);
    await field('state').fill(user.state);
    await field('city').fill(user.city);
    await field('zipcode').fill(user.zipcode);
    await field('mobile_number').fill(user.mobileNumber);
    await clickWhenReady(field('create-account'));
  }
}
