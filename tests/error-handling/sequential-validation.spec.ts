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

  test('Re-submitting the form after fixing only the first reported error reveals the next missing-field error (sequential validation)', async ({ page }) => {
    const errorBanner = page.locator('[data-test="error"]');

    // Leave all fields empty, click Continue, assert error banner text 'Error: First Name is required'
    await page.locator('[data-test="continue"]').click();
    await expect(errorBanner).toHaveText('Error: First Name is required');

    // Enter 'Jane' in First Name only, click Continue again, assert error banner text updates
    // to 'Error: Last Name is required'
    await page.locator('[data-test="firstName"]').fill('Jane');
    await page.locator('[data-test="continue"]').click();
    await expect(errorBanner).toHaveText('Error: Last Name is required');

    // Enter 'Doe' in Last Name, click Continue again, assert error banner text updates to
    // 'Error: Postal Code is required'
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="continue"]').click();
    await expect(errorBanner).toHaveText('Error: Postal Code is required');

    // Enter '11111' in Zip, click Continue, assert no error and user reaches checkout-step-two.html
    await page.locator('[data-test="postalCode"]').fill('11111');
    await page.locator('[data-test="continue"]').click();

    // Wait for the SPA router to actually complete the step-two transition before asserting on
    // the URL. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default 5s expect timeout, so rely on page.waitForURL's longer navigation
    // timeout instead of a bare toHaveURL assertion racing the route change.
    await page.waitForURL(/checkout-step-two\.html/);
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(errorBanner).toHaveCount(0);
  });
});
