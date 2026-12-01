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
  test('Logout mid-checkout and re-login does not leave the user on a stale checkout page', async ({ page }) => {
    // Log in
    await page.goto('https://www.saucedemo.com');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await expect(page).toHaveURL(/inventory\.html/);

    // Add a product, navigate to the Checkout Information page
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.locator('[data-test="shopping-cart-link"]').click();
    await expect(page).toHaveURL(/cart\.html/);
    await page.locator('[data-test="checkout"]').click();
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    // Open the hamburger menu (JS-dispatched click workaround, since a plain .click() on the
    // animated react-burger-menu button is known to hang indefinitely) and click Logout
    const logoutLink = await openHamburgerMenuAndGetLink(page, 'logout-sidebar-link');
    await logoutLink.click();

    // Assert redirected to /
    await expect(page).toHaveURL('https://www.saucedemo.com/');

    // Attempt to go back to the checkout flow
    await page.evaluate(() => window.history.back());

    // Assert the user ends up on/redirected to the login page with the 'you can only access ...
    // when you are logged in' error rather than viewing cached checkout content
    await expect(page).toHaveURL('https://www.saucedemo.com/');
    const errorBanner = page.locator('[data-test="error"]');
    await expect(errorBanner).toBeVisible();
    await expect(errorBanner).toHaveText(/Epic sadface: You can only access '.*' when you are logged in\./);

    // Log back in with standard_user/secret_sauce
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();

    // Assert the user lands on /inventory.html (not the previous checkout step)
    await expect(page).toHaveURL(/inventory\.html/);
  });
});
