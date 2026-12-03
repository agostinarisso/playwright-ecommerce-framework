import type { Locator, Page } from '@playwright/test';
import { clickWhenReady } from '../utils/click-when-ready.js';

export class CheckoutPage {
  readonly deliveryAddress: Locator;
  readonly billingAddress: Locator;
  readonly orderRows: Locator;
  readonly totalAmount: Locator;
  readonly comment: Locator;
  readonly placeOrderLink: Locator;

  constructor(private readonly page: Page) {
    this.deliveryAddress = page.locator('#address_delivery');
    this.billingAddress = page.locator('#address_invoice');
    this.orderRows = page.locator('#cart_info tbody tr[id^="product-"]');
    this.totalAmount = page
      .locator('#cart_info tbody tr')
      .filter({ hasText: 'Total Amount' })
      .locator('.cart_total_price');
    this.comment = page.locator('textarea[name="message"]');
    this.placeOrderLink = page.getByRole('link', { name: 'Place Order' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/checkout');
  }

  async placeOrder(): Promise<void> {
    await clickWhenReady(this.placeOrderLink);
  }
}
