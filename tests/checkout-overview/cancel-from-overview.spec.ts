// spec: SCRUM-101 AC3 - Order Overview
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('AC3 - Order Overview', () => {
  test('Cancel on Checkout Overview page returns to the Products/Inventory page (not the cart)', async ({ page }) => {
    // Navigate to SauceDemo app
    await page.goto('https://www.saucedemo.com');

    // Log in with username 'standard_user' and password 'secret_sauce'
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    // Add a product to the cart
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    // Verify cart badge shows '1'
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

    // Go to cart page
    await page.locator('[data-test="shopping-cart-link"]').click();

    // Click Checkout
    await page.locator('[data-test="checkout"]').click();

    // Enter valid First Name, Last Name, Zip
    await page.locator('[data-test="firstName"]').fill('John');
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="postalCode"]').fill('12345');

    // Click Continue to reach the Overview page
    await page.locator('[data-test="continue"]').click();

    // Wait for the SPA router to actually complete the step-two transition before asserting on
    // the URL. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default 5s expect timeout, so rely on page.waitForURL's longer navigation
    // timeout instead of a bare toHaveURL assertion racing the route change.
    await page.waitForURL(/\/checkout-step-two\.html$/);
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);

    // Wait for the Overview page to fully render before interacting further. This client-side
    // router re-uses the same document across route changes, and clicking Cancel too quickly
    // after the URL updates can race the React re-render that (re)binds the page's event
    // handlers - on WebKit this race was observed to land the click on a stale handler.
    await expect(page.locator('[data-test="checkout-summary-container"]')).toBeVisible();

    // Click Cancel on the Overview page
    await page.locator('[data-test="cancel"]').click();

    // Assert redirected to /inventory.html (not /cart.html)
    await expect(page).toHaveURL(/\/inventory\.html$/);

    // Assert cart badge still shows the previously added item count (cart preserved, order not placed)
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
  });
});
