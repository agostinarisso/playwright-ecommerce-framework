import type { Locator, Page } from '@playwright/test';
import { clickWhenReady } from '../utils/click-when-ready.js';
import type { PaymentCard } from '../testdata/types.js';

export class PaymentPage {
  readonly payButton: Locator;

  constructor(private readonly page: Page) {
    this.payButton = page.getByTestId('pay-button');
  }

  async goto(): Promise<void> {
    await this.page.goto('/payment');
  }

  async pay(card: PaymentCard): Promise<void> {
    await this.page.getByTestId('name-on-card').fill(card.nameOnCard);
    await this.page.getByTestId('card-number').fill(card.number);
    await this.page.getByTestId('cvc').fill(card.cvc);
    await this.page.getByTestId('expiry-month').fill(card.expiryMonth);
    await this.page.getByTestId('expiry-year').fill(card.expiryYear);
    await clickWhenReady(this.payButton);
  }
}
