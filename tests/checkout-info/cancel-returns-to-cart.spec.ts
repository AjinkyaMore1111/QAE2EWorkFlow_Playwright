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

  test('Cancel on Checkout Information page returns the user to the Cart page without saving data', async ({ page }) => {
    // Enter First Name 'Temp', Last Name 'User', Zip '00000'
    await page.locator('[data-test="firstName"]').fill('Temp');
    await page.locator('[data-test="lastName"]').fill('User');
    await page.locator('[data-test="postalCode"]').fill('00000');

    // Click Cancel (not Continue)
    await page.locator('[data-test="cancel"]').click();

    // Assert redirected to /cart.html and the cart item added earlier is still present
    await expect(page).toHaveURL(/.*\/cart\.html/);
    await expect(page.locator('.cart_item', { hasText: 'Sauce Labs Backpack' })).toBeVisible();

    // Click Checkout again to return to Checkout Information page
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL(/.*\/checkout-step-one\.html/);

    // Assert First Name/Last Name/Zip fields are all empty again (data not retained across Cancel)
    await expect(page.locator('[data-test="firstName"]')).toHaveValue('');
    await expect(page.locator('[data-test="lastName"]')).toHaveValue('');
    await expect(page.locator('[data-test="postalCode"]')).toHaveValue('');
  });
});
