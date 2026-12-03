import type { Locator, Page } from '@playwright/test';
import { clickWhenReady } from '../../utils/click-when-ready.js';

export class Header {
  readonly signupLoginLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly loggedInAs: Locator;

  constructor(page: Page) {
    const header = page.locator('#header');
    this.signupLoginLink = header.getByRole('link', { name: 'Signup / Login' });
    this.logoutLink = header.getByRole('link', { name: 'Logout' });
    this.deleteAccountLink = header.getByRole('link', { name: 'Delete Account' });
    this.loggedInAs = header.getByText('Logged in as');
  }

  async logout(): Promise<void> {
    await clickWhenReady(this.logoutLink);
  }

  async deleteAccount(): Promise<void> {
    await clickWhenReady(this.deleteAccountLink);
  }
}
