import type { Download, Locator, Page } from '@playwright/test';
import { text } from 'node:stream/consumers';
import { clickWhenReady } from '../utils/click-when-ready.js';

export class OrderConfirmationPage {
  readonly orderPlaced: Locator;
  readonly confirmationMessage: Locator;
  readonly downloadInvoiceLink: Locator;

  constructor(private readonly page: Page) {
    this.orderPlaced = page.getByTestId('order-placed');
    this.confirmationMessage = page.getByText('Congratulations! Your order has been confirmed!');
    this.downloadInvoiceLink = page.getByRole('link', { name: 'Download Invoice' });
  }

  async downloadInvoice(): Promise<{ fileName: string; content: string }> {
    const downloadStarted: Promise<Download> = this.page.waitForEvent('download');
    await clickWhenReady(this.downloadInvoiceLink);
    const download = await downloadStarted;

    return {
      fileName: download.suggestedFilename(),
      content: await text(await download.createReadStream()),
    };
  }
}
