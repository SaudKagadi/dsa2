import { test, expect } from '../fixtures/testFixtures';
import { CHECKOUT_CUSTOMER, PRODUCTS, USERS } from '../test-data/testData';

/**
 * Bug-Hunt Suite:
 * Run against `?bugMode=1` (`npm run test:bug-hunt`) to demonstrate how
 * automated QA catches the 4 injected defects documented in docs/BUG_REPORTS.md.
 * In normal mode, these tests are skipped so CI stays green.
 */
test.describe('Bug-Hunt Verification (BUG_MODE=1)', () => {
  test.skip(process.env.BUG_MODE !== '1', 'Run with BUG_MODE=1 to demonstrate defect detection');

  test('BUG-01: FLAT200 incorrectly applies below ₹1,000 minimum', async ({ loginPage, catalogPage, cartPage }) => {
    await loginPage.goto(true);
    await loginPage.login(USERS.standard.email, USERS.standard.password);
    await catalogPage.addProductToCart(PRODUCTS.cable.id); // ₹499
    await catalogPage.openCart();

    await cartPage.applyPromo('FLAT200');
    await expect(cartPage.promoMessage).toContainText('minimum subtotal of ₹1,000');
  });

  test('BUG-02: Quantity decrement allows 0 instead of stopping at 1', async ({ loginPage, catalogPage, cartPage }) => {
    await loginPage.goto(true);
    await loginPage.login(USERS.standard.email, USERS.standard.password);
    await catalogPage.addProductToCart(PRODUCTS.earbuds.id);
    await catalogPage.openCart();

    await cartPage.decrementQty(PRODUCTS.earbuds.id);
    expect(await cartPage.getQty(PRODUCTS.earbuds.id)).toBe(1);
  });

  test('BUG-03: Checkout accepts invalid 5-digit phone number', async ({ loginPage, catalogPage, cartPage }) => {
    await loginPage.goto(true);
    await loginPage.login(USERS.standard.email, USERS.standard.password);
    await catalogPage.addProductToCart(PRODUCTS.earbuds.id);
    await catalogPage.openCart();

    await cartPage.fillCheckoutAndSubmit({ ...CHECKOUT_CUSTOMER, phone: '12345' });
    await expect(cartPage.checkoutError).toContainText('10-digit Indian mobile');
  });

  test('BUG-04: Price Low-to-High sorts lexicographically instead of numerically', async ({ loginPage, catalogPage }) => {
    await loginPage.goto(true);
    await loginPage.login(USERS.standard.email, USERS.standard.password);
    await catalogPage.sortBy('price-asc');
    const prices = await catalogPage.getDisplayedPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
});
