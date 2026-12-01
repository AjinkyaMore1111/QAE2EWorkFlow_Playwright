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

  test('Cart page displays all added items with name, description, price and quantity', async ({ page }) => {
    // Add 'Sauce Labs Backpack' to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    // Add 'Sauce Labs Bike Light' to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();

    // Assert cart badge shows '2' and both buttons became Remove buttons
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');
    await expect(page.locator('[data-test="remove-sauce-labs-backpack"]')).toBeVisible();
    await expect(page.locator('[data-test="remove-sauce-labs-bike-light"]')).toBeVisible();

    // Click cart icon, assert navigated to /cart.html with header 'Your Cart'
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(page.locator('.title')).toHaveText('Your Cart');

    // Assert both products listed with correct name, description, price, quantity '1', and their own Remove button
    const backpackItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Backpack' });
    await expect(backpackItem.locator('.inventory_item_name')).toHaveText('Sauce Labs Backpack');
    await expect(backpackItem.locator('.inventory_item_desc')).toHaveText(
      "carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection."
    );
    await expect(backpackItem.locator('.inventory_item_price')).toHaveText('$29.99');
    await expect(backpackItem.locator('.cart_quantity')).toHaveText('1');
    await expect(backpackItem.locator('[data-test="remove-sauce-labs-backpack"]')).toBeVisible();

    const bikeLightItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Bike Light' });
    await expect(bikeLightItem.locator('.inventory_item_name')).toHaveText('Sauce Labs Bike Light');
    await expect(bikeLightItem.locator('.inventory_item_desc')).toHaveText(
      "A red light isn't the desired state in testing but it sure helps when riding your bike at night. Water-resistant with 3 lighting modes, 1 AAA battery included."
    );
    await expect(bikeLightItem.locator('.inventory_item_price')).toHaveText('$9.99');
    await expect(bikeLightItem.locator('.cart_quantity')).toHaveText('1');
    await expect(bikeLightItem.locator('[data-test="remove-sauce-labs-bike-light"]')).toBeVisible();

    // Assert no subtotal/total element exists on this page (confirmed expected behavior, not a bug)
    await expect(page.locator('.summary_total_label')).toHaveCount(0);
    await expect(page.locator('.summary_subtotal_label')).toHaveCount(0);

    // Assert 'Continue Shopping' and 'Checkout' buttons are visible and enabled
    const continueShoppingBtn = page.locator('[data-test="continue-shopping"]');
    const checkoutBtn = page.locator('[data-test="checkout"]');
    await expect(continueShoppingBtn).toBeVisible();
    await expect(continueShoppingBtn).toBeEnabled();
    await expect(checkoutBtn).toBeVisible();
    await expect(checkoutBtn).toBeEnabled();
  });
});
