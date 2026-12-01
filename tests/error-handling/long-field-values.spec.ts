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

  test('Extremely long input values in checkout fields do not break the form (boundary condition)', async ({ page }) => {
    // Enter a 200-character string of repeated letters in First Name, another 200-char string in
    // Last Name, a 50-character numeric string in Zip, click Continue
    const longFirstName = 'a'.repeat(200);
    const longLastName = 'b'.repeat(200);
    const longZip = '1'.repeat(50);

    await page.locator('[data-test="firstName"]').fill(longFirstName);
    await page.locator('[data-test="lastName"]').fill(longLastName);
    await page.locator('[data-test="postalCode"]').fill(longZip);
    await page.locator('[data-test="continue"]').click();

    // Wait for the SPA router to actually complete the step-two transition before asserting on
    // the URL. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default 5s expect timeout, so rely on page.waitForURL's longer navigation
    // timeout instead of a bare toHaveURL assertion racing the route change.
    await page.waitForURL(/checkout-step-two\.html/);

    // Assert no page crash/JS error occurs and the user progresses to checkout-step-two.html
    // (values accepted - confirmed no max-length enforcement)
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(page.locator('[data-test="error"]')).toHaveCount(0);

    // Assert the Overview page still renders its key elements (price total section) without
    // layout failure
    await expect(page.locator('[data-test="total-label"]')).toBeVisible();
  });
});
