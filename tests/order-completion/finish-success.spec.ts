// spec: SCRUM-101 AC4 - Order Completion
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('AC4 - Order Completion', () => {
  test('Clicking Finish completes the order and shows the success confirmation page', async ({ page }) => {
    // Log in, add a product, proceed Cart -> Checkout -> valid info -> Continue to Overview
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

    // Wait for the SPA router to actually complete the step-two transition before clicking
    // Finish. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default action/expect timeouts, so give it an explicit, generous wait
    // instead of clicking immediately after Continue.
    await page.waitForURL(/checkout-step-two\.html/);

    // Click Finish
    await page.locator('[data-test="finish"]').click();
    await page.waitForURL(/\/checkout-complete\.html$/);

    // Assert redirected to /checkout-complete.html with header 'Checkout: Complete!'
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Complete!');

    // Assert success heading and message are visible
    await expect(page.getByText('Thank you for your order!')).toBeVisible();
    await expect(
      page.getByText('Your order has been dispatched, and will arrive just as fast as the pony can get there!')
    ).toBeVisible();

    // Assert a Pony Express image is present
    await expect(page.getByAltText('Pony Express')).toBeVisible();

    // Assert 'Back Home' button is visible and enabled
    const backHomeButton = page.locator('[data-test="back-to-products"]');
    await expect(backHomeButton).toBeVisible();
    await expect(backHomeButton).toBeEnabled();
  });
});
