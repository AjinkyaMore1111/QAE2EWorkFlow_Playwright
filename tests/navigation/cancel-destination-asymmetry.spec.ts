// spec: SCRUM-101 - Edge Cases, Business Rules and Navigation
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Edge Cases, Business Rules and Navigation', () => {
  test('Cancel on Checkout Information page vs Cancel on Overview page navigate to different destinations', async ({ page }) => {
    // Log in
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await expect(page).toHaveURL(/inventory\.html/);

    // Add a product to cart
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

    // Go to Cart -> Checkout (Checkout Information page) -> click Cancel
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(/cart\.html/);
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await page.locator('[data-test="cancel"]').click();

    // Assert landed on /cart.html
    await expect(page).toHaveURL(/cart\.html/);

    // Click Checkout again, fill valid info, Continue to Overview
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await page.locator('[data-test="firstName"]').fill('John');
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="postalCode"]').fill('12345');
    await page.locator('[data-test="continue"]').click();

    // Wait for the SPA router to actually complete the step-two transition before asserting on
    // the URL. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default 5s expect timeout, so rely on page.waitForURL's longer navigation
    // timeout instead of a bare toHaveURL assertion racing the route change.
    await page.waitForURL(/checkout-step-two\.html/);
    await expect(page).toHaveURL(/checkout-step-two\.html/);

    // Wait for the Overview page to fully render before interacting further. This client-side
    // router re-uses the same document across route changes, and clicking Cancel too quickly
    // after the URL updates can race the React re-render that (re)binds the page's event
    // handlers - on WebKit this race was observed to land the click on a stale handler.
    await expect(page.locator('[data-test="checkout-summary-container"]')).toBeVisible();

    // Click Cancel on the Overview page
    await page.locator('[data-test="cancel"]').click();

    // Assert landed on /inventory.html (not /cart.html), confirming the asymmetry
    await expect(page).toHaveURL(/inventory\.html/);
  });
});
