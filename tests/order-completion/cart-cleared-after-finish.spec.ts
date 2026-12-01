// spec: SCRUM-101 AC4 - Order Completion
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('AC4 - Order Completion', () => {
  test('Completing an order clears the cart', async ({ page }) => {
    // Log in and add 2 products, badge shows '2'
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
    const cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    await expect(cartBadge).toHaveText('2');

    // Complete the full checkout flow (Checkout -> valid info -> Continue -> Finish) to reach the confirmation page
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.locator('[data-test="checkout"]').click();
    await page.locator('[data-test="firstName"]').fill('John');
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="postalCode"]').fill('12345');
    await page.locator('[data-test="continue"]').click();

    // Wait for the SPA router to actually complete the step-two transition before clicking
    // Finish. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default action/expect timeouts, so give it an explicit, generous wait
    // instead of clicking immediately after Continue.
    await page.waitForURL(/checkout-step-two\.html/);

    await page.locator('[data-test="finish"]').click();
    await page.waitForURL(/\/checkout-complete\.html$/);
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);

    // Assert cart badge is absent on the confirmation page
    await expect(cartBadge).toHaveCount(0);

    // Click 'Back Home', then navigate directly to /cart.html
    await page.locator('[data-test="back-to-products"]').click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await page.goto('https://www.saucedemo.com/cart.html');

    // Assert the cart page shows no items
    await expect(page.locator('[data-test="inventory-item"]')).toHaveCount(0);
  });
});
