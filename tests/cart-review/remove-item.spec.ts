// spec: specs/plan.md
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('AC1 - Cart Review', () => {
  test.beforeEach(async ({ page }) => {
    // Log in
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test("Removing an item from the cart page updates the list immediately", async ({ page }) => {
    const cartBadge = page.locator('[data-test="shopping-cart-badge"]');

    // Add 'Sauce Labs Backpack' and 'Sauce Labs Bike Light' to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();

    // Open cart page, assert both listed and badge shows '2'
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(/cart\.html/);
    const backpackItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Backpack' });
    const bikeLightItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Bike Light' });
    await expect(backpackItem).toBeVisible();
    await expect(bikeLightItem).toBeVisible();
    await expect(cartBadge).toHaveText('2');

    // Click 'Remove' on 'Sauce Labs Bike Light' line item only
    await bikeLightItem.locator('[data-test="remove-sauce-labs-bike-light"]').click();

    // Assert it's immediately removed from the list, badge updates to '1', and 'Sauce Labs Backpack' remains listed unaffected
    await expect(bikeLightItem).toHaveCount(0);
    await expect(cartBadge).toHaveText('1');
    await expect(backpackItem).toBeVisible();
    await expect(backpackItem.locator('.inventory_item_name')).toHaveText('Sauce Labs Backpack');
  });
});
