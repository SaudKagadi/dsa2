import { Locator, Page, expect } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;
  readonly storeSection: Locator;
  readonly searchInput: Locator;
  readonly categoryFilter: Locator;
  readonly sortSelect: Locator;
  readonly productGrid: Locator;
  readonly cartToggleButton: Locator;
  readonly cartCount: Locator;
  readonly userGreeting: Locator;
  readonly logoutButton: Locator;
  readonly catalogError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.storeSection = page.getByTestId('store-section');
    this.searchInput = page.getByTestId('search-input');
    this.categoryFilter = page.getByTestId('category-filter');
    this.sortSelect = page.getByTestId('sort-select');
    this.productGrid = page.getByTestId('product-grid');
    this.cartToggleButton = page.getByTestId('cart-toggle-btn');
    this.cartCount = page.getByTestId('cart-count');
    this.userGreeting = page.getByTestId('user-greeting');
    this.logoutButton = page.getByTestId('logout-btn');
    this.catalogError = page.getByTestId('catalog-error');
  }

  async addProductToCart(productId: number) {
    await this.page.getByTestId(`add-to-cart-${productId}`).click();
  }

  async openCart() {
    await this.cartToggleButton.click();
  }

  async search(term: string) {
    await this.searchInput.fill(term);
  }

  async filterByCategory(category: 'ALL' | 'Electronics' | 'Audio' | 'Accessories') {
    await this.categoryFilter.selectOption(category);
  }

  async sortBy(option: 'default' | 'price-asc' | 'price-desc') {
    await this.sortSelect.selectOption(option);
  }

  async getDisplayedPrices(): Promise<number[]> {
    const priceTexts = await this.page.locator('[data-testid^="product-price-"]').allTextContents();
    return priceTexts.map((t) => Number(t.replace(/[₹,]/g, '').trim()));
  }

  async expectLoggedIn(name: string) {
    await expect(this.storeSection).toBeVisible();
    await expect(this.userGreeting).toContainText(name);
  }
}
