import { test, expect } from '../fixtures/testFixtures';
import { USERS } from '../test-data/testData';

test.describe('Authentication Flows', () => {
  test('@smoke Valid user logs in and logs out cleanly', async ({ loginPage, catalogPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.standard.email, USERS.standard.password);
    await catalogPage.expectLoggedIn(USERS.standard.name);

    await catalogPage.logoutButton.click();
    await expect(loginPage.loginSection).toBeVisible();
  });

  test('@regression Invalid credentials show 401 error message', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.invalid.email, USERS.invalid.password);
    await loginPage.expectError('Invalid email or password.');
  });

  test('@regression Locked user account is blocked with 403 message', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.locked.email, USERS.locked.password);
    await loginPage.expectError('Account is locked.');
  });

  test('@regression Empty email or password triggers client-side validation', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('', '');
    await loginPage.expectError('Email and password are required.');
  });
});
