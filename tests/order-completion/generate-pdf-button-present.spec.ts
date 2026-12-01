// spec: SCRUM-101 AC4 - Order Completion
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('AC4 - Order Completion', () => {
  test('Generate PDF order control is present on the confirmation page', async ({ page }) => {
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

    // Wait for the SPA router to actually complete the step-two transition before interacting
    // further. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default action/expect timeouts, so rely on page.waitForURL's longer
    // navigation timeout instead of clicking immediately after the Continue click.
    await page.waitForURL(/checkout-step-two\.html/);

    await page.locator('[data-test="finish"]').click();
    await page.waitForURL(/\/checkout-complete\.html$/);
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);

    // Assert a 'Generate PDF order' button/control is present and visible
    await expect(page.getByRole('button', { name: 'Generate PDF order' })).toBeVisible();
  });
});
