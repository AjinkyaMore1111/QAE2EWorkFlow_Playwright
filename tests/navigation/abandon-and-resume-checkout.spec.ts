// spec: SCRUM-101 - Edge Cases, Business Rules and Navigation
// seed: tests/seed.spec.ts
import { test, expect, Page } from '@playwright/test';

// The react-burger-menu sidebar used by the site toggles open/closed via a plain DOM
// click on #react-burger-menu-btn, but a direct Playwright `.click()` on that button
// hangs indefinitely (known library quirk), so it must be invoked via page.evaluate().
// That JS-dispatched click is also unreliable on its own: the slide-in panel can open
// and then, moments later (after its ~0.5s CSS transition settles), silently fall back
// to `display: none` again - apparently a race between the toggle and the library's own
// close/outside-click logic. A single open check right after the click can therefore
// report "open" when the panel is actually about to re-close. This helper re-dispatches
// the click until the target link is visible AND stays visible past that settle window,
// then returns the now-reliably-open link locator for the caller to interact with.
async function openHamburgerMenuAndGetLink(page: Page, testId: string) {
  const link = page.locator(`[data-test="${testId}"]`);
  await expect(async () => {
    const isOpen = await page
      .locator('.bm-menu-wrap')
      .evaluate((el) => window.getComputedStyle(el).display !== 'none');
    if (!isOpen) {
      await page.evaluate(() => (document.getElementById('react-burger-menu-btn') as HTMLElement).click());
    }
    // Confirm the link is visible now, and still visible after the slide animation /
    // potential auto-close window has had time to play out.
    await expect(link).toBeVisible({ timeout: 2_000 });
    await page.waitForTimeout(600);
    await expect(link).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  return link;
}

test.describe('Edge Cases, Business Rules and Navigation', () => {
  test('Cart contents and in-progress checkout are not affected by navigating away and back without completing the order', async ({ page }) => {
    // Log in
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await expect(page).toHaveURL(/inventory\.html/);

    // Add 'Sauce Labs Fleece Jacket' (badge shows '1')
    await page.locator('[data-test="add-to-cart-sauce-labs-fleece-jacket"]').click();
    const cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    await expect(cartBadge).toHaveText('1');

    // Go to Cart page, click Checkout
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(/cart\.html/);
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    // Use the hamburger menu (JS-dispatched click workaround, since a plain .click() on the
    // animated react-burger-menu button is known to hang indefinitely) to navigate to 'All Items'
    // without finishing checkout
    const allItemsLink = await openHamburgerMenuAndGetLink(page, 'inventory-sidebar-link');
    await allItemsLink.click();

    // Assert back on Products page with badge still showing '1'
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(cartBadge).toHaveText('1');

    // Navigate back to Cart page, assert 'Sauce Labs Fleece Jacket' still present with quantity 1
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(/cart\.html/);
    const fleeceJacketItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Fleece Jacket' });
    await expect(fleeceJacketItem).toBeVisible();
    await expect(fleeceJacketItem.locator('.cart_quantity')).toHaveText('1');

    // Click Checkout again and complete the flow (valid info -> Continue -> Finish)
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
    await page.locator('[data-test="finish"]').click();

    // Assert order completes successfully with the confirmation page shown
    await page.waitForURL(/checkout-complete\.html/);
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Complete!');
  });
});
