// SCRUM-101: SauceDemo checkout flow
// suite: AC5 - Error Handling / Invalid Data
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('AC5 - Error Handling / Invalid Data', () => {
  test.beforeEach(async ({ page }) => {
    // Reach Checkout Information page: login, add an item to the cart, go to cart, click Checkout
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test('Whitespace-only input in a required field is accepted (documents current behavior)', async ({ page }) => {
    // Enter a single space ' ' in First Name, 'Doe' in Last Name, '12345' in Zip, click Continue
    await page.locator('[data-test="firstName"]').fill(' ');
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="postalCode"]').fill('12345');
    await page.locator('[data-test="continue"]').click();

    // Assert user progresses to checkout-step-two.html (no error shown) - validation only
    // checks string length/presence, not trimmed content
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(page.locator('[data-test="error"]')).toHaveCount(0);
  });
});
