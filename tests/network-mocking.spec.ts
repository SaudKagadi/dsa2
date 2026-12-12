import { test, expect } from '../fixtures/testFixtures';
import { CHECKOUT_CUSTOMER, PRODUCTS, USERS } from '../test-data/testData';

test.describe('API & Network Interception Tests', () => {
  test('@regression Graceful error banner when /api/products returns 500', async ({ page, loginPage, catalogPage }) => {
    await page.route('**/api/products', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' })
      });
    });

    await loginPage.goto();
    await loginPage.login(USERS.standard.email, USERS.standard.password);
    await expect(catalogPage.catalogError).toBeVisible();
    await expect(catalogPage.catalogError).toContainText('Unable to load products');
  });

  test('@regression Verify /api/checkout request payload and 201 response', async ({ authenticatedCatalog, cartPage, page }) => {
    await authenticatedCatalog.addProductToCart(PRODUCTS.earbuds.id);
    await authenticatedCatalog.openCart();

    const [request, response] = await Promise.all([
      page.waitForRequest((req) => req.url().includes('/api/checkout') && req.method() === 'POST'),
      page.waitForResponse((res) => res.url().includes('/api/checkout') && res.status() === 201),
      cartPage.fillCheckoutAndSubmit(CHECKOUT_CUSTOMER)
    ]);

    const sentPayload = request.postDataJSON();
    expect(sentPayload.total).toBe(PRODUCTS.earbuds.price);
    expect(sentPayload.customer.pincode).toBe('400001');

    const responseBody = await response.json();
    expect(responseBody.status).toBe('CONFIRMED');
    expect(responseBody.orderId).toMatch(/^SG-\d{6}$/);
  });
});
