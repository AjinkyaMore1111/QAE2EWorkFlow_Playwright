// spec: SCRUM-101 AC3 - Order Overview
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('AC3 - Order Overview', () => {
  test('Price Total updates correctly based on number/price of items in cart', async ({ page }) => {
    // Navigate to SauceDemo app
    await page.goto('https://www.saucedemo.com');

    // Log in with username 'standard_user' and password 'secret_sauce'
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    // Add 'Sauce Labs Onesie' to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-onesie"]').click();

    // Verify cart badge shows '1'
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

    // Go to cart page
    await page.locator('[data-test="shopping-cart-link"]').click();

    // Click Checkout
    await page.locator('[data-test="checkout"]').click();

    // Enter First Name 'Jane', Last Name 'Smith', Zip '54321'
    await page.locator('[data-test="firstName"]').fill('Jane');
    await page.locator('[data-test="lastName"]').fill('Smith');
    await page.locator('[data-test="postalCode"]').fill('54321');

    // Click Continue to reach Overview page
    await page.locator('[data-test="continue"]').click();

    // Wait for the SPA router to actually complete the step-two transition before asserting on
    // the URL. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default 5s expect timeout, so rely on page.waitForURL's longer navigation
    // timeout instead of a bare toHaveURL assertion racing the route change.
    await page.waitForURL(/\/checkout-step-two\.html$/);
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);

    // Verify Item total is $7.99
    const subtotalText = await page.locator('[data-test="subtotal-label"]').innerText();
    const subtotal = parseFloat(subtotalText.match(/\$(\d+\.\d{2})/)![1]);
    expect(subtotal).toBeCloseTo(7.99, 2);

    // Extract the displayed Tax and Total values and assert Total === Item total + Tax exactly
    const taxText = await page.locator('[data-test="tax-label"]').innerText();
    const totalText = await page.locator('[data-test="total-label"]').innerText();

    const tax = parseFloat(taxText.match(/\$(\d+\.\d{2})/)![1]);
    const total = parseFloat(totalText.match(/\$(\d+\.\d{2})/)![1]);

    expect(Math.round((subtotal + tax) * 100) / 100).toBe(total);
  });
});
