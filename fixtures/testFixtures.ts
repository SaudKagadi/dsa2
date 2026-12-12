import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { CatalogPage } from '../pages/CatalogPage';
import { CartPage } from '../pages/CartPage';
import { USERS } from '../test-data/testData';

type MyFixtures = {
  loginPage: LoginPage;
  catalogPage: CatalogPage;
  cartPage: CartPage;
  authenticatedCatalog: CatalogPage;
};

export const test = base.extend<MyFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  authenticatedCatalog: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    const catalogPage = new CatalogPage(page);
    await loginPage.goto();
    await loginPage.login(USERS.standard.email, USERS.standard.password);
    await catalogPage.expectLoggedIn(USERS.standard.name);
    await use(catalogPage);
  }
});

export { expect } from '@playwright/test';
