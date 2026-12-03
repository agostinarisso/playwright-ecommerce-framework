import type { Locator, Page } from '@playwright/test';
import { clickWhenReady } from '../utils/click-when-ready.js';
import type { ContactMessage } from '../testdata/types.js';

export class ContactPage {
  readonly name: Locator;
  readonly email: Locator;
  readonly subject: Locator;
  readonly message: Locator;
  readonly attachment: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;

  constructor(private readonly page: Page) {
    this.name = page.getByTestId('name');
    this.email = page.getByTestId('email');
    this.subject = page.getByTestId('subject');
    this.message = page.getByTestId('message');
    this.attachment = page.locator('input[name="upload_file"]');
    this.submitButton = page.getByTestId('submit-button');
    this.successMessage = page.locator('.status.alert-success');
  }

  async goto(): Promise<void> {
    // The submit handler is bound by an inline script: wait for the full load.
    await this.page.goto('/contact_us', { waitUntil: 'load' });
  }

  async fill(data: ContactMessage): Promise<void> {
    await this.name.fill(data.name);
    await this.email.fill(data.email);
    await this.subject.fill(data.subject);
    await this.message.fill(data.message);
  }

  /** The form asks for confirmation with a native dialog, which Playwright dismisses by default. */
  async submit(dialogAction: 'accept' | 'dismiss'): Promise<void> {
    this.page.once('dialog', (dialog) => void dialog[dialogAction]());
    await clickWhenReady(this.submitButton);
  }
}
