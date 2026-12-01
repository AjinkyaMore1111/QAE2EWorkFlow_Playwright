# SauceDemo Checkout Flow Test Plan (SCRUM-101)

## Application Overview

This test plan covers the end-to-end e-commerce checkout flow of the SauceDemo demo application (https://www.saucedemo.com) for user story SCRUM-101. It validates five acceptance criteria: (AC1) Cart Review, (AC2) Checkout Information Entry, (AC3) Order Overview, (AC4) Order Completion, and (AC5) Error Handling, plus supporting business rules around authentication, mandatory fields, empty-cart handling, cart clearing on completion, and cancel/navigation behavior.

Test credentials: username `standard_user`, password `secret_sauce` (password for all seeded users is `secret_sauce`).

Application structure discovered during exploration:
- Login page (`/`): Username, Password fields, Login button.
- Inventory/Products page (`/inventory.html`): product grid with "Add to cart" buttons and a cart icon/badge in the header showing item count.
- Cart page (`/cart.html`, header "Your Cart"): table with QTY and Description columns listing each item's name, description, and price, a "Remove" button per line item, and "Continue Shopping" / "Checkout" buttons. NOTE (finding): the Cart page does NOT display a subtotal/total price anywhere - the price total (Item total, Tax, Total) only appears later on the Checkout Overview page. This is a deviation from a literal reading of AC1 ("sees total price calculation" on the cart page) and should be flagged to the product/dev team if a running total on the cart page was actually expected.
- Checkout: Your Information page (`/checkout-step-one.html`): First Name, Last Name, Zip/Postal Code text fields (data-test attributes `firstName`, `lastName`, `postalCode`), and Cancel / Continue buttons. Validation is presence-only (no format/character validation was found - special characters and symbols are accepted in all three fields). Validation order: First Name is checked first, then Last Name, then Postal Code - only one error is shown at a time, for the first empty required field encountered in that order. Error message format observed: "Error: First Name is required", "Error: Last Name is required", "Error: Postal Code is required", displayed in a red banner with a "Dismiss error" (X) button. Cancel returns the user to the Cart page (`/cart.html`).
- Checkout: Overview page (`/checkout-step-two.html`): read-only item summary (qty, name, description, price, no Remove buttons), "Payment Information: SauceCard #31337", "Shipping Information: Free Pony Express Delivery!", a "Price Total" section with "Item total", "Tax", and "Total" lines, and Cancel / Finish buttons. Cancel from this page returns the user to the Products/Inventory page (`/inventory.html`), NOT the cart page - this asymmetry (step-one Cancel -> cart, step-two Cancel -> inventory) is a notable navigation behavior to verify explicitly.
- Checkout: Complete page (`/checkout-complete.html`): "Checkout: Complete!" header, Pony Express image, heading "Thank you for your order!", confirmation message "Your order has been dispatched, and will arrive just as fast as the pony can get there!", and "Back Home" and "Generate PDF order" buttons. Completing an order empties the cart (badge disappears). "Back Home" navigates to the Products/Inventory page.
- Authentication/business rule: directly navigating to any checkout URL (e.g. `/checkout-step-one.html`) while logged out redirects to the login page and shows the error "Epic sadface: You can only access '/checkout-step-one.html' when you are logged in."
- Edge case/finding: the Cart page's "Checkout" button remains enabled even when the cart is empty, and the flow can be completed end-to-end (down to a $0.00 Total and a successful "Thank you for your order!" page) with zero items in the cart. This contradicts the stated business rule "cart cannot be empty when proceeding to checkout" and is called out explicitly as a test case so the team can decide whether this is a defect.
- Browser back-button behavior: navigating back from the Overview page returns to the Checkout Information page, but the previously entered First Name / Last Name / Zip values are NOT retained (fields render empty).

## Test Scenarios

### 1. AC1 - Cart Review

**Seed:** `tests/seed.spec.ts`

#### 1.1. Cart page displays all added items with name, description, price and quantity

**File:** `tests/cart-review/cart-displays-items.spec.ts`

**Steps:**
  1. Navigate to https://www.saucedemo.com and log in with username `standard_user` / password `secret_sauce`.
    - expect: Login succeeds and the user lands on the Products/Inventory page (`/inventory.html`).
  2. On the inventory page, click 'Add to cart' for 'Sauce Labs Backpack' ($29.99) and 'Sauce Labs Bike Light' ($9.99).
    - expect: The cart icon badge in the header updates to show '2'.
    - expect: Both 'Add to cart' buttons change to 'Remove' buttons.
  3. Click the cart icon in the header.
    - expect: User is navigated to the Cart page (`/cart.html`) with header title 'Your Cart'.
  4. Inspect the cart item list.
    - expect: Both 'Sauce Labs Backpack' and 'Sauce Labs Bike Light' are listed.
    - expect: Each line item shows: quantity '1', product name, full product description text, and correct unit price ($29.99 and $9.99 respectively).
    - expect: Each line item has its own 'Remove' button.
  5. Look for a cart subtotal/total price on the cart page.
    - expect: Document actual behavior: as of current build, no subtotal/total price is displayed on the Cart page itself (total is only shown later on the Checkout Overview page). If the acceptance criteria require a visible total on this page, flag as a defect/gap against AC1.
  6. Verify the 'Continue Shopping' and 'Checkout' buttons are both visible and enabled.
    - expect: Both buttons are present and clickable.

#### 1.2. Continue Shopping button returns to Products page preserving cart contents

**File:** `tests/cart-review/continue-shopping.spec.ts`

**Steps:**
  1. Log in and add 'Sauce Labs Backpack' to the cart, then navigate to the Cart page.
    - expect: Cart page shows 1 item, cart badge shows '1'.
  2. Click 'Continue Shopping'.
    - expect: User is redirected to the Products/Inventory page (`/inventory.html`).
  3. Observe the cart icon badge in the header.
    - expect: Badge still shows '1', confirming cart contents were preserved.
  4. Navigate back to the Cart page via the cart icon.
    - expect: 'Sauce Labs Backpack' is still listed in the cart.

#### 1.3. Cart item quantity increments correctly when the same product cannot be added twice (single add-to-cart per product)

**File:** `tests/cart-review/quantity-behavior.spec.ts`

**Steps:**
  1. Log in and on the Products page click 'Add to cart' once for 'Sauce Labs Backpack'.
    - expect: Button changes to 'Remove'; cart badge shows '1'.
  2. Navigate to the Cart page.
    - expect: Line item for 'Sauce Labs Backpack' shows quantity '1'.
  3. Click 'Remove' on that line item.
    - expect: Item is removed from the cart list.
    - expect: Cart badge disappears (empty cart), confirming no leftover count.
  4. Return to the Products page.
    - expect: 'Add to cart' button is restored for 'Sauce Labs Backpack' (Remove reverted back to Add to cart).

#### 1.4. Removing an item from the cart page updates the list immediately

**File:** `tests/cart-review/remove-item.spec.ts`

**Steps:**
  1. Log in, add 'Sauce Labs Backpack' and 'Sauce Labs Bike Light' to the cart, and open the Cart page.
    - expect: Both items listed; badge shows '2'.
  2. Click 'Remove' on the 'Sauce Labs Bike Light' line item.
    - expect: 'Sauce Labs Bike Light' is immediately removed from the displayed list.
    - expect: Cart badge updates to '1'.
    - expect: 'Sauce Labs Backpack' remains listed unaffected.

### 2. AC2 - Checkout Information Entry

**Seed:** `tests/seed.spec.ts`

#### 2.1. Clicking Checkout from the cart navigates to the Checkout Information page with expected fields

**File:** `tests/checkout-info/navigate-to-checkout-info.spec.ts`

**Steps:**
  1. Log in, add any product to the cart, and open the Cart page.
    - expect: Cart page shows the added item and an enabled 'Checkout' button.
  2. Click 'Checkout'.
    - expect: User is redirected to `/checkout-step-one.html` with page header 'Checkout: Your Information'.
  3. Inspect the form.
    - expect: Form contains three text input fields: 'First Name', 'Last Name', and 'Zip/Postal Code'.
    - expect: 'Cancel' and 'Continue' buttons are both visible and enabled.

#### 2.2. Leaving First Name empty shows a required-field error and blocks progression

**File:** `tests/checkout-info/validation-missing-first-name.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, navigate to the Cart page, and click 'Checkout'.
    - expect: Checkout Information page is displayed.
  2. Leave First Name, Last Name and Zip/Postal Code all empty and click 'Continue'.
    - expect: Page remains on `/checkout-step-one.html` (no navigation occurs).
    - expect: A red error banner appears with the text 'Error: First Name is required'.
    - expect: Error banner includes a dismiss (X) control.
  3. Click the error banner's dismiss control.
    - expect: Error banner is dismissed/hidden.

#### 2.3. Leaving Last Name empty (First Name filled) shows a required-field error and blocks progression

**File:** `tests/checkout-info/validation-missing-last-name.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, navigate to Checkout Information page.
    - expect: Checkout Information page displayed with empty fields.
  2. Enter 'John' in First Name, leave Last Name and Zip/Postal Code empty, then click 'Continue'.
    - expect: Page remains on `/checkout-step-one.html`.
    - expect: Error banner shows 'Error: Last Name is required'.

#### 2.4. Leaving Zip/Postal Code empty (First and Last Name filled) shows a required-field error and blocks progression

**File:** `tests/checkout-info/validation-missing-zip.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, navigate to Checkout Information page.
    - expect: Checkout Information page displayed.
  2. Enter 'John' in First Name, 'Doe' in Last Name, leave Zip/Postal Code empty, then click 'Continue'.
    - expect: Page remains on `/checkout-step-one.html`.
    - expect: Error banner shows 'Error: Postal Code is required'.

#### 2.5. Valid data in all three fields allows progression to the Overview page

**File:** `tests/checkout-info/validation-happy-path.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, navigate to Checkout Information page.
    - expect: Checkout Information page displayed.
  2. Enter First Name 'John', Last Name 'Doe', Zip/Postal Code '12345', then click 'Continue'.
    - expect: No error banner is shown.
    - expect: User is redirected to `/checkout-step-two.html` with header 'Checkout: Overview'.

#### 2.6. Cancel on Checkout Information page returns the user to the Cart page without saving data

**File:** `tests/checkout-info/cancel-returns-to-cart.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, navigate to Checkout Information page, and enter First Name 'Temp', Last Name 'User', Zip '00000'.
    - expect: Fields contain the entered values.
  2. Click 'Cancel' without clicking Continue.
    - expect: User is redirected to the Cart page (`/cart.html`).
    - expect: The previously added cart item(s) are still present (cart is not cleared by Cancel).
  3. Click 'Checkout' again to return to the Checkout Information page.
    - expect: First Name, Last Name, and Zip/Postal Code fields are all empty again (data entered before Cancel is not retained).

### 3. AC5 - Error Handling / Invalid Data

**Seed:** `tests/seed.spec.ts`

#### 3.1. Whitespace-only input in a required field is treated as non-empty (documents current behavior)

**File:** `tests/error-handling/whitespace-only-field.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, navigate to Checkout Information page.
    - expect: Checkout Information page displayed.
  2. Enter a single space character ' ' into First Name, 'Doe' into Last Name, '12345' into Zip/Postal Code, then click 'Continue'.
    - expect: Document actual behavior: because validation only checks for non-empty string length, a whitespace-only value is currently accepted and the user progresses to the Overview page. If leading/trailing-whitespace trimming and re-validation is an intended requirement, flag this as a gap against AC5.

#### 3.2. Special characters and symbols in First Name, Last Name, and Zip/Postal Code are accepted without format validation (documents current behavior)

**File:** `tests/error-handling/special-characters-accepted.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, navigate to Checkout Information page.
    - expect: Checkout Information page displayed.
  2. Enter '!@#$%' into First Name, '^&*()' into Last Name, '!!!###' into Zip/Postal Code, then click 'Continue'.
    - expect: Document actual behavior: no format/character-type validation error is shown; the application only checks that fields are non-empty, so the user successfully progresses to the Checkout Overview page (`/checkout-step-two.html`). If format validation (e.g. alphabetic-only names, numeric/alphanumeric zip) is an intended requirement from AC5, flag this as a defect/gap, since the current app does not enforce it.

#### 3.3. Numeric values in First Name / Last Name are accepted without validation (documents current behavior)

**File:** `tests/error-handling/numeric-name-fields.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, navigate to Checkout Information page.
    - expect: Checkout Information page displayed.
  2. Enter '12345' into First Name, '67890' into Last Name, 'AB123' into Zip/Postal Code, then click 'Continue'.
    - expect: Document actual behavior: the page accepts numeric values in the name fields and alphanumeric value in zip, with no validation error, progressing to the Overview page. Flag to the team if numeric names should be rejected per AC5 intent.

#### 3.4. Extremely long input values in checkout fields do not break the form (boundary condition)

**File:** `tests/error-handling/long-field-values.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, navigate to Checkout Information page.
    - expect: Checkout Information page displayed.
  2. Enter a 200-character string of repeated letters into First Name, another 200-character string into Last Name, and a 50-character string into Zip/Postal Code, then click 'Continue'.
    - expect: No application error/crash occurs.
    - expect: Either the user progresses to the Overview page with the long values accepted, or a reasonable max-length validation message is shown (record actual behavior observed). Page layout on the Overview page should not visibly break/overflow uncontrollably.

#### 3.5. Re-submitting the form after fixing only the first reported error reveals the next missing-field error (sequential validation)

**File:** `tests/error-handling/sequential-validation.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, navigate to Checkout Information page.
    - expect: Checkout Information page displayed.
  2. Leave all fields empty and click 'Continue'.
    - expect: Error banner: 'Error: First Name is required'.
  3. Enter 'Jane' into First Name only, then click 'Continue' again (Last Name and Zip remain empty).
    - expect: Error banner updates to 'Error: Last Name is required' (First Name error no longer shown).
  4. Enter 'Doe' into Last Name, then click 'Continue' again (Zip remains empty).
    - expect: Error banner updates to 'Error: Postal Code is required'.
  5. Enter '11111' into Zip/Postal Code, then click 'Continue'.
    - expect: No error is shown; user proceeds to the Checkout Overview page.

### 4. AC3 - Order Overview

**Seed:** `tests/seed.spec.ts`

#### 4.1. Checkout Overview page displays correct item summary, payment/shipping info, and price breakdown

**File:** `tests/checkout-overview/overview-content.spec.ts`

**Steps:**
  1. Log in, add 'Sauce Labs Backpack' ($29.99) and 'Sauce Labs Bike Light' ($9.99) to the cart.
    - expect: Cart badge shows '2'.
  2. Go to Cart page, click 'Checkout', then enter First Name 'John', Last Name 'Doe', Zip '12345', and click 'Continue'.
    - expect: User lands on `/checkout-step-two.html` with header 'Checkout: Overview'.
  3. Inspect the item summary section.
    - expect: Both items are listed with correct quantity (1 each), name, description, and unit price ($29.99 and $9.99).
    - expect: No 'Remove' buttons are present on this read-only overview (items cannot be edited from here).
  4. Inspect the Payment Information section.
    - expect: Section labeled 'Payment Information:' displays 'SauceCard #31337'.
  5. Inspect the Shipping Information section.
    - expect: Section labeled 'Shipping Information:' displays 'Free Pony Express Delivery!'.
  6. Inspect the Price Total section.
    - expect: 'Item total' equals the sum of item prices: $39.98.
    - expect: 'Tax' is displayed as a calculated value (e.g. $3.20).
    - expect: 'Total' equals Item total + Tax (e.g. $43.18), and the arithmetic is correct.
  7. Verify presence of 'Cancel' and 'Finish' buttons.
    - expect: Both buttons are visible and enabled.

#### 4.2. Price Total updates correctly based on number/price of items in cart

**File:** `tests/checkout-overview/price-calculation-varies.spec.ts`

**Steps:**
  1. Log in and add only 'Sauce Labs Onesie' ($7.99) to the cart.
    - expect: Cart badge shows '1'.
  2. Proceed through Cart -> Checkout -> enter valid info -> Continue to Overview.
    - expect: Overview shows Item total $7.99 and a Tax/Total consistent with the single-item price (tax calculated as a percentage of item total, Total = Item total + Tax).
  3. Record the Tax and Total values, then independently recalculate Total = Item total + Tax.
    - expect: Displayed Total matches the recalculated value exactly (no rounding/arithmetic discrepancy).

#### 4.3. Cancel on Checkout Overview page returns to the Products/Inventory page (not the cart)

**File:** `tests/checkout-overview/cancel-from-overview.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, complete Cart -> Checkout -> valid info -> Continue to reach the Overview page.
    - expect: Overview page is displayed.
  2. Click 'Cancel'.
    - expect: User is redirected to the Products/Inventory page (`/inventory.html`), NOT the Cart page.
    - expect: Cart badge still shows the previously added item count (cart contents are preserved, order was not placed).

#### 4.4. Browser back navigation from Overview returns to Checkout Information page with fields cleared

**File:** `tests/checkout-overview/browser-back-from-overview.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, and proceed to the Overview page by filling valid First Name, Last Name, Zip and clicking Continue.
    - expect: Overview page is displayed.
  2. Use the browser's Back navigation (not the in-app Cancel button).
    - expect: Browser returns to `/checkout-step-one.html`.
    - expect: First Name, Last Name, and Zip/Postal Code fields are rendered empty (previously entered values are not restored from history/cache).

### 5. AC4 - Order Completion

**Seed:** `tests/seed.spec.ts`

#### 5.1. Clicking Finish completes the order and shows the success confirmation page

**File:** `tests/order-completion/finish-success.spec.ts`

**Steps:**
  1. Log in, add one or more products to the cart, and proceed through Cart -> Checkout -> valid information -> Continue to reach the Overview page.
    - expect: Overview page displayed with correct totals.
  2. Click 'Finish'.
    - expect: User is redirected to `/checkout-complete.html` with header 'Checkout: Complete!'.
    - expect: Page displays a success heading 'Thank you for your order!' and the message 'Your order has been dispatched, and will arrive just as fast as the pony can get there!'.
    - expect: A Pony Express image/graphic is displayed.
    - expect: A 'Back Home' button is visible and enabled.

#### 5.2. Completing an order clears the cart

**File:** `tests/order-completion/cart-cleared-after-finish.spec.ts`

**Steps:**
  1. Log in and add 2 products to the cart.
    - expect: Cart badge shows '2'.
  2. Complete the full checkout flow (Checkout -> valid info -> Continue -> Finish).
    - expect: Order Confirmation page displayed.
  3. Observe the cart icon in the header on the confirmation page.
    - expect: Cart badge is absent/shows no count (cart is empty).
  4. Click 'Back Home' and then open the Cart page directly.
    - expect: Cart page shows no items and no 'Checkout' precondition data left over from the previous order.

#### 5.3. Back Home button navigates to the Products/Inventory page

**File:** `tests/order-completion/back-home-navigation.spec.ts`

**Steps:**
  1. Log in, add a product, and complete the full checkout flow through to the Order Confirmation page.
    - expect: Order Confirmation page with 'Back Home' button is displayed.
  2. Click 'Back Home'.
    - expect: User is redirected to the Products/Inventory page (`/inventory.html`).
    - expect: All products show 'Add to cart' (none show 'Remove'), consistent with the now-empty cart.

#### 5.4. Generate PDF order control is present on the confirmation page (supplementary UI check)

**File:** `tests/order-completion/generate-pdf-button-present.spec.ts`

**Steps:**
  1. Log in, add a product, and complete the full checkout flow through to the Order Confirmation page.
    - expect: Order Confirmation page is displayed.
  2. Inspect the action buttons on the page.
    - expect: A 'Generate PDF order' button is present in addition to 'Back Home' (document its presence; detailed PDF-content verification is out of scope for this story).

### 6. Edge Cases, Business Rules and Navigation

**Seed:** `tests/seed.spec.ts`

#### 6.1. Checkout pages require authentication - direct URL access while logged out redirects to login with an error

**File:** `tests/navigation/unauthenticated-access-blocked.spec.ts`

**Steps:**
  1. Ensure the browser session is logged out (log in then use the hamburger menu 'Logout', or clear cookies/local storage).
    - expect: User is on the login page (`/`).
  2. Directly navigate the browser to `https://www.saucedemo.com/checkout-step-one.html`.
    - expect: User is redirected back to the login page (`/`).
    - expect: An error banner is shown: "Epic sadface: You can only access '/checkout-step-one.html' when you are logged in."
  3. Repeat the direct-navigation attempt for `/cart.html` and `/checkout-step-two.html` while logged out.
    - expect: Both attempts similarly redirect to the login page with an equivalent 'you can only access ... when you are logged in' error referencing the respective path.

#### 6.2. Proceeding to checkout with an empty cart is currently NOT blocked (business-rule deviation to confirm/flag)

**File:** `tests/edge-cases/empty-cart-checkout.spec.ts`

**Steps:**
  1. Log in and, without adding any products, navigate directly to the Cart page (`/cart.html`).
    - expect: Cart page shows no items, cart badge is empty.
    - expect: 'Checkout' button is nevertheless visible and NOT disabled.
  2. Click 'Checkout'.
    - expect: Document actual behavior: the app currently navigates to the Checkout Information page (`/checkout-step-one.html`) despite the empty cart, rather than blocking the action or showing an 'empty cart' message. This contradicts the stated business rule 'cart cannot be empty when proceeding to checkout' - record as a defect/gap for the team to confirm intended behavior.
  3. Enter valid First Name, Last Name, and Zip/Postal Code, then click 'Continue'.
    - expect: User proceeds to the Overview page, which displays no line items and a Price Total of 'Item total: $0', 'Tax: $0.00', 'Total: $0.00'.
  4. Click 'Finish'.
    - expect: Document actual behavior: the app allows the $0 order to complete and shows the standard 'Thank you for your order!' confirmation page, confirming the empty-cart order is not blocked anywhere in the flow. Flag as a business-rule violation for product/dev follow-up.

#### 6.3. Cancel on Checkout Information page vs Cancel on Overview page navigate to different destinations

**File:** `tests/navigation/cancel-destination-asymmetry.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, go to Cart page, click 'Checkout' to reach the Checkout Information page, then click 'Cancel'.
    - expect: User lands on the Cart page (`/cart.html`).
  2. Click 'Checkout' again, fill in valid First Name/Last Name/Zip, click 'Continue' to reach the Overview page, then click 'Cancel'.
    - expect: User lands on the Products/Inventory page (`/inventory.html`), not the Cart page.
    - expect: Confirm and document this asymmetry between the two Cancel buttons' destinations as expected current behavior (useful for tester/dev awareness; raise with the team if both Cancel actions were expected to behave consistently, e.g. both returning to the Cart).

#### 6.4. Cart contents and in-progress checkout are not affected by navigating away and back without completing the order

**File:** `tests/navigation/abandon-and-resume-checkout.spec.ts`

**Steps:**
  1. Log in and add 'Sauce Labs Fleece Jacket' to the cart.
    - expect: Cart badge shows '1'.
  2. Go to Cart page, click 'Checkout', then use the hamburger menu to navigate to 'All Items' (Products page) without finishing checkout.
    - expect: User is back on the Products page; cart badge still shows '1'.
  3. Navigate back to the Cart page.
    - expect: 'Sauce Labs Fleece Jacket' is still present in the cart with quantity 1.
  4. Click 'Checkout' again and complete the flow (valid info -> Continue -> Finish).
    - expect: Order completes successfully and the confirmation page is shown.

#### 6.5. Logout mid-checkout and re-login does not leave the user on a stale checkout page

**File:** `tests/navigation/logout-mid-checkout.spec.ts`

**Steps:**
  1. Log in, add a product to the cart, and navigate to the Checkout Information page.
    - expect: Checkout Information page is displayed.
  2. Open the hamburger menu and click 'Logout'.
    - expect: User is redirected to the login page (`/`).
  3. Attempt to use the browser Back button to return to the checkout flow.
    - expect: User is redirected to (or remains on) the login page with the 'you can only access ... when you are logged in' error rather than viewing cached checkout content.
  4. Log back in with `standard_user` / `secret_sauce`.
    - expect: User lands on the Products/Inventory page (default landing page after login), not on the previous checkout step.
