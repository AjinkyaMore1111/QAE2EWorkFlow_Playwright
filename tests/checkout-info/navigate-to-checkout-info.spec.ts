// spec: SCRUM-101
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('AC2 - Checkout Information Entry', () => {
  test('Clicking Checkout from the cart navigates to the Checkout Information page with expected fields', async ({ page }) => {
    // Log in
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    // Add any product
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    // Go to cart page
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(/.*\/cart\.html/);

    // Assert enabled Checkout button
    const checkoutButton = page.locator('[data-test="checkout"]');
    await expect(checkoutButton).toBeVisible();
    await expect(checkoutButton).toBeEnabled();

    // Click Checkout, assert URL and header
    await checkoutButton.click();
    await expect(page).toHaveURL(/.*\/checkout-step-one\.html/);
    await expect(page.locator('.title')).toHaveText('Checkout: Your Information');

    // Assert fields exist
    await expect(page.locator('[data-test="firstName"]')).toBeVisible();
    await expect(page.locator('[data-test="lastName"]')).toBeVisible();
    await expect(page.locator('[data-test="postalCode"]')).toBeVisible();

    // Assert Cancel/Continue buttons visible and enabled
    const cancelButton = page.locator('[data-test="cancel"]');
    const continueButton = page.locator('[data-test="continue"]');
    await expect(cancelButton).toBeVisible();
    await expect(cancelButton).toBeEnabled();
    await expect(continueButton).toBeVisible();
    await expect(continueButton).toBeEnabled();
  });
});
