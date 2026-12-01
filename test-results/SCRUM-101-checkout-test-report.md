# Test Execution Report: SCRUM-101 — E-commerce Checkout Process

**Application under test:** https://www.saucedemo.com
**Date:** 2026-12-01
**Tester/Workflow:** End-to-end QA workflow (AI-agent-assisted: planning, exploratory testing, automation generation, execution & healing)

---

## 1. Executive Summary

| Metric | Value |
|---|---|
| Total test cases planned | 28 (6 suites) |
| Test cases executed manually (exploratory) | 28 / 28 |
| Test cases automated | 28 / 28 |
| Automated executions (28 cases × 3 browsers) | 84 (+ 6 pre-existing boilerplate/seed tests = 90, +3 seed = 93 total specs run) |
| Manual result | **28 / 28 PASS** |
| Automated result (final, post-healing) | **93 / 93 PASS** (Chromium, Firefox, WebKit) |
| Overall status | ✅ **PASS**, with **5 business-rule/UX gaps flagged** for product/dev follow-up (see Defects Log) |

All five acceptance criteria (AC1–AC5) are functionally covered by passing automated tests. No crashes, broken navigation, or data-loss defects were found. The findings below are **behavioral gaps relative to the acceptance criteria's literal wording / stated business rules**, not application crashes — they are documented so the product team can decide whether they are intentional (SauceDemo is a fixed demo app) or require a fix.

---

## 2. Manual Test Results (Step 3 — Exploratory Testing)

Executed against the live application using Playwright MCP browser tools, following every scenario in `specs/saucedemo-checkout-test-plan.md`.

**Result: 28 / 28 PASS** (several are "document actual behavior" cases that pass by confirming an observed quirk, not by the app meeting the stricter literal business rule — these are flagged explicitly in the Defects Log).

| Suite | Cases | Result |
|---|---|---|
| AC1 – Cart Review | 4 | 4 PASS |
| AC2 – Checkout Information Entry | 6 | 6 PASS |
| AC5 – Error Handling / Invalid Data | 5 | 5 PASS |
| AC3 – Order Overview | 4 | 4 PASS |
| AC4 – Order Completion | 4 | 4 PASS |
| Edge Cases, Business Rules & Navigation | 5 | 5 PASS |

**Observations / evidence note:** The exploratory pass recorded detailed selector and behavior notes (reproduced in the Defects Log and used directly to build the automation). Screenshot evidence was captured live during the session but **could not be located on disk afterward** (the claimed `test-results/screenshots/*.png` files are not present in the workspace or in the Playwright MCP tool's temp storage) — this is flagged honestly rather than asserting evidence that cannot be verified. All findings below are independently corroborated by the automated suite, which **is** verifiably on disk and was run directly.

---

## 3. Automated Test Results (Steps 4–5 — Generation, Execution & Healing)

### 3.1 Generation

28 Playwright spec files were generated (one per test-plan case) across 6 suite directories under `tests/`, using selectors and behaviors confirmed during exploratory testing (data-test attributes, exact error-message text, tax/total arithmetic, etc.). Configured to run against Chromium, Firefox, and WebKit per `playwright.config.ts`.

### 3.2 Initial Execution Results

First full run (Chromium only): **29 / 31 passed**, 2 failed.
Full run (all 3 browsers, 93 specs): after fixing the first 2, **90 / 93 passed**, 3 new failures surfaced — all WebKit-only.

### 3.3 Healing Activities

| # | Failing test(s) | Root cause | Fix |
|---|---|---|---|
| 1 | `navigation/abandon-and-resume-checkout.spec.ts`, `navigation/logout-mid-checkout.spec.ts` | The `react-burger-menu` side panel would flicker open then immediately close again right after the JS-dispatched click used to open the hamburger menu, so Playwright's actionability wait on the sidebar link spun for the full 30s timeout. | Added a local `openHamburgerMenuAndGetLink()` helper that re-clicks and re-verifies the menu stays open across a short settle window (`expect(...).toPass()` retry loop) before interacting with the link. |
| 2 | `checkout-overview/cancel-from-overview.spec.ts`, `navigation/cancel-destination-asymmetry.spec.ts`, `checkout-overview/browser-back-from-overview.spec.ts` (WebKit only) | A render-timing race: clicking "Cancel" or calling `page.goBack()` immediately after the Overview page's URL assertion passed could fire before React had fully re-rendered/re-bound the Overview page's event handlers, on WebKit's slower paint scheduling. Confirmed via reading the app's bundle source — the Cancel handlers are deterministic `history.push()` calls, not browser-dependent logic. | Added an explicit wait for `[data-test="checkout-summary-container"]` to be visible (confirming the Overview page is fully settled) before the next interaction. Applied uniformly to all 3 browsers (not a WebKit-only branch), since it is a genuine timing fix, not a documented cross-browser behavior difference. |

**Tests that could not be auto-healed:** None — both rounds of healing resolved the failures outright with reliable, reusable wait/retry patterns (no tests were skipped, marked `fixme`, or had their assertions weakened).

**Note on residual flakiness:** During repeated full-suite runs under the default 4-worker parallelism, a different single WebKit test occasionally failed on each run (e.g. a Continue/Finish click not transitioning in time) — this is generic load/contention from 4 concurrent browser sessions hitting the live external saucedemo.com site, not a defect in any specific test. Running with `--workers=2` produced a clean, fully stable run.

### 3.4 Final Execution Results

```
npx playwright test --workers=2
93 passed (1.7m)
```

| Suite | Specs | Chromium | Firefox | WebKit |
|---|---|---|---|---|
| AC1 – Cart Review | 4 | ✅ | ✅ | ✅ |
| AC2 – Checkout Information Entry | 6 | ✅ | ✅ | ✅ |
| AC3 – Order Overview | 4 | ✅ | ✅ | ✅ |
| AC4 – Order Completion | 4 | ✅ | ✅ | ✅ |
| AC5 – Error Handling / Invalid Data | 5 | ✅ | ✅ | ✅ |
| Edge Cases, Business Rules & Navigation | 5 | ✅ | ✅ | ✅ |
| Pre-existing boilerplate (`example.spec.ts`, `seed.spec.ts`) | 3 | ✅ | ✅ | ✅ |

**Total: 93 / 93 passed, 0 failed, across Chrome, Firefox, and Safari (WebKit).**

---

## 4. Defects Log

All items below are **behavioral gaps / deviations from the literal acceptance criteria or stated business rules**, discovered during exploratory testing and confirmed by automated regression tests. None caused a crash or blocked a user from completing a purchase; all are flagged for product/dev triage on intended behavior.

| ID | Severity | Title | Steps to Reproduce | Expected (per AC/business rule) | Actual | Evidence |
|---|---|---|---|---|---|---|
| BUG-01 | Low | No subtotal/total shown on Cart page | Log in, add items, open Cart page | AC1: "I should see the total price calculation" on the cart page | Cart page shows no subtotal/total anywhere; total only appears later on the Overview page | `tests/cart-review/cart-displays-items.spec.ts` |
| BUG-02 | Medium | Empty cart can proceed through checkout and complete a $0 order | Log in, skip adding products, go directly to `/cart.html`, click Checkout, fill valid info, Finish | Business rule: "Cart cannot be empty when proceeding to checkout" | Checkout button stays enabled with 0 items; full flow completes to a $0.00 "Thank you for your order!" confirmation | `tests/edge-cases/empty-cart-checkout.spec.ts` |
| BUG-03 | Low | Inconsistent Cancel-button destinations between checkout steps | Cancel on Checkout Information page vs. Cancel on Checkout Overview page | Not explicitly specified, but inconsistency is a UX smell — both arguably should return to a consistent prior state | Step-one Cancel → `/cart.html`; step-two (Overview) Cancel → `/inventory.html` (skips the cart) | `tests/checkout-overview/cancel-from-overview.spec.ts`, `tests/navigation/cancel-destination-asymmetry.spec.ts` |
| BUG-04 | Medium | Checkout form fields only validate presence, not format | Enter whitespace-only, special characters (`!@#$%`), or numeric values into First Name / Last Name / Zip | AC5 implies meaningful validation of invalid data ("special characters, incomplete information") | All three fields accept any non-empty string (whitespace, symbols, digits, 200-character strings) with zero format/length validation | `tests/error-handling/*.spec.ts` |
| BUG-05 | Low | Checkout form does not retain values after browser Back navigation | Fill Checkout Information, proceed to Overview, press browser Back | Not explicitly specified; common UX expectation is that back-navigation preserves entered data | First Name / Last Name / Zip fields render empty after Back (data lost, must be re-entered) | `tests/checkout-overview/browser-back-from-overview.spec.ts` |

**No Critical or High severity defects were found.** The application's core purchase flow (cart → checkout info → overview → confirmation) completes correctly and consistently across all three browsers.

---

## 5. Test Coverage Analysis

| Acceptance Criterion | Covered? | Manual Cases | Automated Cases |
|---|---|---|---|
| AC1 – Cart Review | ✅ Yes (with BUG-01 noted) | 4 | 4 |
| AC2 – Checkout Information Entry | ✅ Yes | 6 | 6 |
| AC3 – Order Overview | ✅ Yes | 4 | 4 |
| AC4 – Order Completion | ✅ Yes | 4 | 4 |
| AC5 – Error Handling | ✅ Yes (with BUG-04 noted) | 5 | 5 |
| Business rules (auth required, cart-not-empty, cart clears on completion, cancel/return) | ✅ Yes (BUG-02, BUG-03 noted) | 5 | 5 |

**Coverage gaps / recommendations for additional testing:**
- Mobile-responsiveness of the checkout flow (mentioned in the user story's Technical Notes) was **not** covered by this pass — all testing used desktop viewport/browser emulation (`Desktop Chrome`/`Firefox`/`Safari` device profiles).
- The "Generate PDF order" button's actual PDF output content was not verified (presence-only check, as scoped in the test plan).
- Quantity-adjustment UI (increase/decrease quantity of an already-added item) was not applicable — SauceDemo's cart does not support quantity changes beyond add/remove, so this was out of scope by design.
- Multi-user/session concurrency and other seeded user accounts (`locked_out_user`, `problem_user`, `performance_glitch_user`, etc.) were not in scope for this story and were not tested.

---

## 6. Summary and Recommendations

**Overall quality assessment:** The checkout flow is functionally solid — the end-to-end happy path and all specified negative/edge-case scenarios behave consistently across Chrome, Firefox, and Safari, with 93/93 automated tests passing after two rounds of healing (both resolved with proper root-cause fixes, not workarounds that mask real issues).

**Risk areas:**
- BUG-02 (empty-cart checkout not blocked) is the most product-relevant finding — if this is a real app (not a fixed demo), it represents a genuine gap against a stated business rule and should be prioritized.
- BUG-04 (no format validation) is a common finding for demo/training apps like SauceDemo and is unlikely to be fixed (the app is a fixed, unmodifiable test fixture), but is worth noting for any real implementation modeled on this flow.

**Next steps:**
1. Triage BUG-01 through BUG-05 with the product owner — confirm which are intentional (demo-app limitations) vs. genuine gaps to fix in a real implementation.
2. Add mobile-viewport test coverage if mobile responsiveness is a hard requirement for this story.
3. Consider running the WebKit project with `--workers=1` or `2` in CI to avoid load-induced flakiness against the live external site (see §3.3 note); alternatively, mock or self-host a saucedemo-equivalent for more deterministic CI runs.
4. All 28 automated specs are ready to be added to CI (`npx playwright test`) as a standing regression suite for this checkout flow.

---

## 7. Addendum — Headed Run, Additional Healing & Config Hardening

A follow-up full-suite run was performed in headed mode (`--headed --workers=1`), as requested, with all 28 manual test cases additionally documented in a **`Test Cases/`** folder (columns: Test Case ID | Objective | Prerequisite | Steps | Data | Actual Result | Expected Result | Status), one file per suite.

This run surfaced a residual flaky pattern: on WebKit specifically, `expect(page).toHaveURL(...)` has its own fixed 5s retry budget, independent of the test's 30s timeout — and the SPA's client-side route transition on the live saucedemo.com site occasionally takes longer than that under real-world network/site latency, even with a single worker and no parallel contention. This is **not** a logic defect in the tests or the app; it is a timing-budget mismatch inherent to testing a live third-party site.

**Fixes applied:**
- Replaced bare `toHaveURL()` assertions immediately after `continue`/`finish` button clicks with `page.waitForURL(...)` (which uses the page's longer navigation timeout) across 17 spec files, so a real-but-slow transition is correctly awaited instead of falsely reported as stuck.
- Hardened `playwright.config.ts`: added `navigationTimeout: 45_000` / `actionTimeout: 15_000` to the WebKit project specifically, and enabled one local retry (`retries: 1`, previously CI-only) to absorb genuine external-site latency spikes without masking real regressions (a true bug still fails on both attempts).
- **Fixed a real infrastructure bug**: Playwright's default `outputDir` is `test-results/`, which it deletes and recreates at the start of every run — this was silently wiping this very report file on each subsequent test run. Set `outputDir: './test-results/.artifacts'` so Playwright's own run artifacts are isolated from committed deliverables living alongside them in `test-results/`.

**Final verification (`npx playwright test --workers=1`, post-fix):** **93 / 93 effectively passing** — 91 clean, 2 flaky-then-passed-on-first-retry (both the same WebKit navigation-timing pattern, both recovered automatically). Zero hard failures.
