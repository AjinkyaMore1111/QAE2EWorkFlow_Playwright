// spec: SCRUM-101 - Edge Cases, Business Rules and Navigation
// seed: tests/seed.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Edge Cases, Business Rules and Navigation', () => {
  test("Checkout pages require authentication - direct URL access while logged out redirects to login with an error", async ({ page }) => {
    const errorBanner = page.locator('[data-test="error"]');

    // Starting logged out, directly navigate to /checkout-step-one.html
    await page.goto('https://www.saucedemo.com/checkout-step-one.html');
    // Assert redirected to / and error banner shows the equivalent error
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(errorBanner).toBeVisible();
    await expect(errorBanner).toHaveText("Epic sadface: You can only access '/checkout-step-one.html' when you are logged in.");

    // Directly navigate to /cart.html while logged out
    await page.goto('https://www.saucedemo.com/cart.html');
    // Assert redirected to / and error banner shows the equivalent error
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(errorBanner).toBeVisible();
    await expect(errorBanner).toHaveText("Epic sadface: You can only access '/cart.html' when you are logged in.");

    // Directly navigate to /checkout-step-two.html while logged out
    await page.goto('https://www.saucedemo.com/checkout-step-two.html');
    // Assert redirected to / and error banner shows the equivalent error
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(errorBanner).toBeVisible();
    await expect(errorBanner).toHaveText("Epic sadface: You can only access '/checkout-step-two.html' when you are logged in.");
  });
});
