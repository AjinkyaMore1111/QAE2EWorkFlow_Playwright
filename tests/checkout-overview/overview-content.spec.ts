// spec: SCRUM-101 AC3 - Order Overview
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('AC3 - Order Overview', () => {
  test('Checkout Overview page displays correct item summary, payment/shipping info, and price breakdown', async ({ page }) => {
    // Navigate to SauceDemo app
    await page.goto('https://www.saucedemo.com');

    // Log in with username 'standard_user' and password 'secret_sauce'
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    // Add 'Sauce Labs Backpack' to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    // Add 'Sauce Labs Bike Light' to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();

    // Verify cart badge shows '2'
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');

    // Go to cart page
    await page.locator('[data-test="shopping-cart-link"]').click();

    // Click Checkout
    await page.locator('[data-test="checkout"]').click();

    // Enter First Name 'John', Last Name 'Doe', Zip '12345'
    await page.locator('[data-test="firstName"]').fill('John');
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="postalCode"]').fill('12345');

    // Click Continue
    await page.locator('[data-test="continue"]').click();

    // Wait for the SPA router to actually start the step-two transition before asserting on the
    // URL, so the assertion doesn't race a navigation that hasn't begun yet.
    await page.waitForURL(/\/checkout-step-two\.html$/);

    // Verify landed on checkout-step-two.html with header 'Checkout: Overview'
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Overview');

    // Assert both items listed with quantity 1 each, correct name/description/price, and no Remove buttons
    const cartList = page.locator('[data-test="cart-list"]');
    const items = cartList.locator('[data-test="inventory-item"]');
    await expect(items).toHaveCount(2);

    const backpackItem = cartList.locator('[data-test="inventory-item"]', { hasText: 'Sauce Labs Backpack' });
    await expect(backpackItem.locator('[data-test="item-quantity"]')).toHaveText('1');
    await expect(backpackItem.locator('[data-test="inventory-item-name"]')).toHaveText('Sauce Labs Backpack');
    await expect(backpackItem.locator('[data-test="inventory-item-desc"]')).not.toBeEmpty();
    await expect(backpackItem.locator('[data-test="inventory-item-price"]')).toHaveText('$29.99');

    const bikeLightItem = cartList.locator('[data-test="inventory-item"]', { hasText: 'Sauce Labs Bike Light' });
    await expect(bikeLightItem.locator('[data-test="item-quantity"]')).toHaveText('1');
    await expect(bikeLightItem.locator('[data-test="inventory-item-name"]')).toHaveText('Sauce Labs Bike Light');
    await expect(bikeLightItem.locator('[data-test="inventory-item-desc"]')).not.toBeEmpty();
    await expect(bikeLightItem.locator('[data-test="inventory-item-price"]')).toHaveText('$9.99');

    await expect(cartList.getByRole('button', { name: 'Remove' })).toHaveCount(0);

    // Assert Payment Information shows 'SauceCard #31337'
    await expect(page.locator('[data-test="payment-info-value"]')).toHaveText('SauceCard #31337');

    // Assert Shipping Information shows 'Free Pony Express Delivery!'
    await expect(page.locator('[data-test="shipping-info-value"]')).toHaveText('Free Pony Express Delivery!');

    // Assert Item total is $39.98, Tax is a calculated value, and Total = Item total + Tax exactly
    const subtotalText = await page.locator('[data-test="subtotal-label"]').innerText();
    const taxText = await page.locator('[data-test="tax-label"]').innerText();
    const totalText = await page.locator('[data-test="total-label"]').innerText();

    const subtotal = parseFloat(subtotalText.match(/\$(\d+\.\d{2})/)![1]);
    const tax = parseFloat(taxText.match(/\$(\d+\.\d{2})/)![1]);
    const total = parseFloat(totalText.match(/\$(\d+\.\d{2})/)![1]);

    expect(subtotal).toBeCloseTo(39.98, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);

    // Assert Cancel and Finish buttons are visible and enabled
    await expect(page.locator('[data-test="cancel"]')).toBeVisible();
    await expect(page.locator('[data-test="cancel"]')).toBeEnabled();
    await expect(page.locator('[data-test="finish"]')).toBeVisible();
    await expect(page.locator('[data-test="finish"]')).toBeEnabled();
  });
});
