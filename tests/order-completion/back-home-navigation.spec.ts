// spec: SCRUM-101 AC4 - Order Completion
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('AC4 - Order Completion', () => {
  test('Back Home button navigates to the Products/Inventory page', async ({ page }) => {
    // Log in, add a product, complete the full checkout flow to the confirmation page
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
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

    // Click 'Back Home'
    await page.locator('[data-test="back-to-products"]').click();

    // Assert redirected to /inventory.html
    await expect(page).toHaveURL(/\/inventory\.html$/);

    // Assert all products show 'Add to cart' buttons (none show 'Remove'), consistent with the now-empty cart
    const inventoryItems = page.locator('[data-test="inventory-item"]');
    const addToCartButtons = page.locator('button:has-text("Add to cart")');
    await expect(page.locator('button:has-text("Remove")')).toHaveCount(0);
    await expect(addToCartButtons.first()).toBeVisible();
    await expect(addToCartButtons).toHaveCount(await inventoryItems.count());
  });
});
