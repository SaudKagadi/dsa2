import { test, expect } from '../fixtures/testFixtures';
import { CHECKOUT_CUSTOMER, PRODUCTS } from '../test-data/testData';

test.describe('End-to-End Checkout & Promo Code Validation', () => {
  test('@smoke Complete E2E purchase with SAVE10 promo code', async ({ authenticatedCatalog, cartPage }) => {
    await authenticatedCatalog.addProductToCart(PRODUCTS.earbuds.id); // ₹1,499
    await expect(authenticatedCatalog.cartCount).toHaveText('1');

    await authenticatedCatalog.openCart();
    await cartPage.applyPromo('SAVE10');
    await expect(cartPage.promoMessage).toContainText('SAVE10 applied');
    await expect(cartPage.subtotalValue).toHaveText('₹1,499');
    await expect(cartPage.discountValue).toHaveText('-₹150');
    await expect(cartPage.totalValue).toHaveText('₹1,349');

    await cartPage.fillCheckoutAndSubmit(CHECKOUT_CUSTOMER);
    await cartPage.expectOrderConfirmed();
    await expect(cartPage.orderTotal).toHaveText('₹1,349');
  });

  test('@regression FLAT200 promo rejects subtotal below ₹1,000 threshold', async ({ authenticatedCatalog, cartPage }) => {
    await authenticatedCatalog.addProductToCart(PRODUCTS.cable.id); // ₹499
    await authenticatedCatalog.openCart();

    await cartPage.applyPromo('FLAT200');
    await expect(cartPage.promoMessage).toContainText('minimum subtotal of ₹1,000');
    await expect(cartPage.totalValue).toHaveText('₹499');
  });

  test('@regression Expired promo code shows clear error', async ({ authenticatedCatalog, cartPage }) => {
    await authenticatedCatalog.addProductToCart(PRODUCTS.earbuds.id);
    await authenticatedCatalog.openCart();

    await cartPage.applyPromo('EXPIRED50');
    await expect(cartPage.promoMessage).toContainText('expired');
  });

  test('@regression Checkout validates 10-digit Indian mobile and 6-digit pincode', async ({ authenticatedCatalog, cartPage }) => {
    await authenticatedCatalog.addProductToCart(PRODUCTS.earbuds.id);
    await authenticatedCatalog.openCart();

    await cartPage.fillCheckoutAndSubmit({
      ...CHECKOUT_CUSTOMER,
      phone: '12345'
    });
    await expect(cartPage.checkoutError).toContainText('10-digit Indian mobile');

    await cartPage.fillCheckoutAndSubmit({
      ...CHECKOUT_CUSTOMER,
      pincode: '400'
    });
    await expect(cartPage.checkoutError).toContainText('6-digit pin code');
  });
});
