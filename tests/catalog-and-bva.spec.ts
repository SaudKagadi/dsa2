import { test, expect } from '../fixtures/testFixtures';
import { PRODUCTS } from '../test-data/testData';

test.describe('Catalog Filtering, Sorting & Cart Quantity BVA', () => {
  test('@smoke Search and category filter narrow down products accurately', async ({ authenticatedCatalog }) => {
    await authenticatedCatalog.filterByCategory('Audio');
    await expect(authenticatedCatalog.page.getByTestId(`product-card-${PRODUCTS.earbuds.id}`)).toBeVisible();
    await expect(authenticatedCatalog.page.getByTestId(`product-card-${PRODUCTS.keyboard.id}`)).toBeHidden();

    await authenticatedCatalog.search('Earbuds');
    await expect(authenticatedCatalog.page.locator('[data-testid^="product-card-"]')).toHaveCount(1);
  });

  test('@regression Price sorting Low-to-High orders numerically (not lexicographically)', async ({ authenticatedCatalog }) => {
    await authenticatedCatalog.sortBy('price-asc');
    const prices = await authenticatedCatalog.getDisplayedPrices();
    expect(prices.length).toBeGreaterThan(2);

    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('@regression Cart quantity respects Boundary Value Analysis (min=1, max=stock)', async ({ authenticatedCatalog, cartPage }) => {
    // Keyboard has stock=5 (so max allowed qty is 5, lower than global cap 10)
    await authenticatedCatalog.addProductToCart(PRODUCTS.keyboard.id);
    await authenticatedCatalog.openCart();

    // Lower boundary: decrementing from 1 should stay at 1
    await cartPage.decrementQty(PRODUCTS.keyboard.id);
    expect(await cartPage.getQty(PRODUCTS.keyboard.id)).toBe(1);

    // Upper boundary: increment up to stock=5, 6th click must stay at 5
    for (let i = 0; i < 6; i++) {
      await cartPage.incrementQty(PRODUCTS.keyboard.id);
    }
    expect(await cartPage.getQty(PRODUCTS.keyboard.id)).toBe(PRODUCTS.keyboard.stock);

    // Remove item empties cart
    await cartPage.removeItem(PRODUCTS.keyboard.id);
    await expect(cartPage.page.getByTestId('empty-cart')).toBeVisible();
  });
});
