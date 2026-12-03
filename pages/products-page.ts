import type { Locator, Page } from '@playwright/test';
import { clickWhenReady } from '../utils/click-when-ready.js';
import { CartModal } from './components/cart-modal.js';

export class ProductsPage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly sectionTitle: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly cartModal: CartModal;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByPlaceholder('Search Product');
    // Icon-only button without accessible name or data-qa: the id is the stable option.
    this.searchButton = page.locator('#submit_search');
    const results = page.locator('.features_items');
    this.sectionTitle = results.getByRole('heading', { level: 2 }).first();
    this.productCards = results.locator('.product-image-wrapper');
    this.productNames = this.productCards.locator('.productinfo p');
    this.cartModal = new CartModal(page);
  }

  async goto(): Promise<void> {
    await this.page.goto('/products');
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await clickWhenReady(this.searchButton);
  }

  productCard(name: string): Locator {
    return this.productCards.filter({
      has: this.page.locator('.productinfo p').getByText(name, { exact: true }),
    });
  }

  async addToCart(name: string): Promise<void> {
    // Each card renders the link twice (card and hover overlay); target the card one.
    await clickWhenReady(this.productCard(name).locator('.productinfo .add-to-cart'));
  }
}
