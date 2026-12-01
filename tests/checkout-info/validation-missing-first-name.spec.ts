// spec: SCRUM-101
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('AC2 - Checkout Information Entry', () => {
  test.beforeEach(async ({ page }) => {
    // Log in, add a product to the cart, and navigate to the Checkout Information page
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL(/.*\/checkout-step-one\.html/);
  });

  test('Leaving First Name empty shows a required-field error and blocks progression', async ({ page }) => {
    // Leave all fields empty, click Continue
    await page.locator('[data-test="continue"]').click();

    // Assert still on checkout-step-one.html and error banner shows correct message
    await expect(page).toHaveURL(/.*\/checkout-step-one\.html/);
    const errorBanner = page.locator('[data-test="error"]');
    await expect(errorBanner).toBeVisible();
    await expect(errorBanner).toHaveText('Error: First Name is required');

    // Click dismiss, assert error banner is hidden
    await page.locator('[data-test="error-button"]').click();
    await expect(errorBanner).toBeHidden();
  });
});
