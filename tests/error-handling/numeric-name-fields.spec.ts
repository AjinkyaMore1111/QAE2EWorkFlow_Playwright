// SCRUM-101: SauceDemo checkout flow
// suite: AC5 - Error Handling / Invalid Data
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('AC5 - Error Handling / Invalid Data', () => {
  test.beforeEach(async ({ page }) => {
    // Reach Checkout Information page: login, add an item to the cart, go to cart, click Checkout
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test('Numeric values in First Name/Last Name are accepted without validation (documents current behavior)', async ({ page }) => {
    // Enter '12345' in First Name, '67890' in Last Name, 'AB123' in Zip, click Continue
    await page.locator('[data-test="firstName"]').fill('12345');
    await page.locator('[data-test="lastName"]').fill('67890');
    await page.locator('[data-test="postalCode"]').fill('AB123');
    await page.locator('[data-test="continue"]').click();

    // Wait for the SPA router to actually complete the step-two transition before asserting on
    // the URL. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default 5s expect timeout, so rely on page.waitForURL's longer navigation
    // timeout instead of a bare toHaveURL assertion racing the route change.
    await page.waitForURL(/checkout-step-two\.html/);

    // Assert user progresses to checkout-step-two.html with no error banner
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(page.locator('[data-test="error"]')).toHaveCount(0);
  });
});
