// spec: SCRUM-101 - Edge Cases, Business Rules and Navigation
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Edge Cases, Business Rules and Navigation', () => {
  test('Proceeding to checkout with an empty cart is currently not blocked (documents business-rule deviation)', async ({ page }) => {
    // Log in
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await expect(page).toHaveURL(/inventory\.html/);

    // Without adding any products, navigate directly to the cart page
    await page.goto('https://www.saucedemo.com/cart.html');

    // Assert no items shown and no cart badge
    await expect(page.locator('.cart_item')).toHaveCount(0);
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveCount(0);

    // Assert the Checkout button is visible and NOT disabled
    const checkoutButton = page.locator('[data-test="checkout"]');
    await expect(checkoutButton).toBeVisible();
    await expect(checkoutButton).toBeEnabled();

    // Click Checkout - assert navigation proceeds to /checkout-step-one.html (not blocked)
    await checkoutButton.click();
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    // Enter valid First Name/Last Name/Zip, click Continue
    await page.locator('[data-test="firstName"]').fill('John');
    await page.locator('[data-test="lastName"]').fill('Doe');
    await page.locator('[data-test="postalCode"]').fill('12345');
    await page.locator('[data-test="continue"]').click();

    // Wait for the SPA router to actually complete the step-two transition before asserting on
    // the URL. Under parallel load (e.g. WebKit with concurrent workers), the navigation can take
    // longer than the default 5s expect timeout, so rely on page.waitForURL's longer navigation
    // timeout instead of a bare toHaveURL assertion racing the route change.
    await page.waitForURL(/checkout-step-two\.html/);

    // Assert user reaches the Overview page showing $0 item total, tax, and total
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(page.locator('[data-test="subtotal-label"]')).toHaveText(/Item total: \$0(\.00)?/);
    await expect(page.locator('[data-test="tax-label"]')).toHaveText('Tax: $0.00');
    await expect(page.locator('[data-test="total-label"]')).toHaveText('Total: $0.00');

    // Click Finish - assert the order completes and the confirmation page is shown
    await page.locator('[data-test="finish"]').click();
    await page.waitForURL(/checkout-complete\.html/);
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Complete!');
  });
});
