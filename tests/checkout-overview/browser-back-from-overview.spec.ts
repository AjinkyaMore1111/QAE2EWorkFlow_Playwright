// spec: SCRUM-101 AC3 - Order Overview
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('AC3 - Order Overview', () => {
  test('Browser back navigation from Overview returns to Checkout Information page with fields cleared', async ({ page }) => {
    // Navigate to SauceDemo app
    await page.goto('https://www.saucedemo.com');

    // Log in with username 'standard_user' and password 'secret_sauce'
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    // Add a product to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    // Go to cart page
    await page.locator('[data-test="shopping-cart-link"]').click();

    // Click Checkout
    await page.locator('[data-test="checkout"]').click();

    // Fill valid First Name, Last Name, Zip
    await page.locator('[data-test="firstName"]').fill('John');
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="postalCode"]').fill('12345');

    // Click Continue to reach Overview page
    await page.locator('[data-test="continue"]').click();

    // Wait for the SPA router to actually complete the step-two transition before asserting on
    // the URL. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default 5s expect timeout, so rely on page.waitForURL's longer navigation
    // timeout instead of a bare toHaveURL assertion racing the route change.
    await page.waitForURL(/\/checkout-step-two\.html$/);
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);

    // Wait for the Overview page to fully render before navigating away. This client-side
    // router re-uses the same document across route changes, and calling goBack() too quickly
    // after the URL updates can race the React re-render for the new route - on WebKit this
    // race was observed to leave the previous page's form state/DOM in place after going back.
    await expect(page.locator('[data-test="checkout-summary-container"]')).toBeVisible();

    // Use browser back navigation (page.goBack()), not the in-app Cancel button
    await page.goBack();

    // Verify URL is /checkout-step-one.html
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);

    // Verify First Name, Last Name, and Zip/Postal Code inputs are all empty
    await expect(page.locator('[data-test="firstName"]')).toBeEmpty();
    await expect(page.locator('[data-test="lastName"]')).toBeEmpty();
    await expect(page.locator('[data-test="postalCode"]')).toBeEmpty();
  });
});
