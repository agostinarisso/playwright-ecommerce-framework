import type { Locator, Page } from '@playwright/test';
import { clickWhenReady } from '../utils/click-when-ready.js';

export interface CartLine {
  row: Locator;
  name: Locator;
  price: Locator;
  quantity: Locator;
  total: Locator;
  removeButton: Locator;
}

export class CartPage {
  readonly rows: Locator;
  readonly emptyMessage: Locator;
  readonly proceedToCheckout: Locator;
  readonly checkoutModal: Locator;
  readonly registerLoginLink: Locator;

  constructor(private readonly page: Page) {
    this.rows = page.locator('#cart_info_table tbody tr');
    this.emptyMessage = page.getByText('Cart is empty!');
    // Anchor without href, so it has no link role.
    this.proceedToCheckout = page.getByText('Proceed To Checkout');
    this.checkoutModal = page.locator('#checkoutModal');
    this.registerLoginLink = this.checkoutModal.getByRole('link', { name: 'Register / Login' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/view_cart');
  }

  async checkout(): Promise<void> {
    await clickWhenReady(this.proceedToCheckout);
  }

  async remove(productName: string): Promise<void> {
    await clickWhenReady(this.line(productName).removeButton);
  }

  line(productName: string): CartLine {
    const row = this.rows.filter({
      has: this.page.getByRole('link', { name: productName, exact: true }),
    });

    return {
      row,
      name: row.locator('.cart_description h4'),
      price: row.locator('.cart_price'),
      quantity: row.locator('.cart_quantity'),
      total: row.locator('.cart_total_price'),
      removeButton: row.locator('.cart_quantity_delete'),
    };
  }
}
