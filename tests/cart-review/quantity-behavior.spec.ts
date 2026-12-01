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

  test('Add to cart / Remove toggle behaves correctly for a single product', async ({ page }) => {
    const addToCartBtn = page.locator('[data-test="add-to-cart-sauce-labs-backpack"]');
    const removeBtn = page.locator('[data-test="remove-sauce-labs-backpack"]');
    const cartBadge = page.locator('[data-test="shopping-cart-badge"]');

    // Click 'Add to cart' for 'Sauce Labs Backpack' once, assert button becomes 'Remove' and badge shows '1'
    await addToCartBtn.click();
    await expect(removeBtn).toBeVisible();
    await expect(addToCartBtn).toHaveCount(0);
    await expect(cartBadge).toHaveText('1');

    // Go to cart page, assert line item quantity is '1'
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(/cart\.html/);
    const backpackItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Backpack' });
    await expect(backpackItem.locator('.cart_quantity')).toHaveText('1');

    // Click 'Remove' on that item, assert item removed from list and badge disappears entirely (no badge element)
    await backpackItem.locator('[data-test="remove-sauce-labs-backpack"]').click();
    await expect(backpackItem).toHaveCount(0);
    await expect(cartBadge).toHaveCount(0);

    // Return to Products page, assert 'Add to cart' button is restored for that product
    await page.locator('[data-test="continue-shopping"]').click();
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.locator('[data-test="add-to-cart-sauce-labs-backpack"]')).toBeVisible();
  });
});
