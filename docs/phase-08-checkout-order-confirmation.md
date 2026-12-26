# Phase 8 — Checkout & Order Confirmation

**ACCEPTED** · The user officially accepted Phase 8 on 2026-12-27 (Asia/Bangkok) and confirmed the verification results below, including 41/41 acceptance criteria and 15/15 Definition of Done items. No new acceptance exceptions were introduced. All previous exceptions and documented limitations remain unchanged.

## Scope and implementation

The supplied Phase 8 brief governs this change. It supersedes the older README phase numbering and pricing examples in the design references. The flow runs from listing through detail and cart to shipping, review and a simulated receipt. Merchandise subtotal equals total in USD. There are no fees, discounts, payments, external order submissions or order history. Phase 9 remains outside scope.

- **Entry** — `CartProvider` reads `mini-ecommerce-cart` synchronously before children render. `CartPage` and `CheckoutPage` use the existing routes. Empty carts, invalid lines, unsafe amounts and unresolved recovered storage block progress. Explicit replacement stays in MainLayout. A valid memory-only cart can proceed with its existing warning.
- **Freshness** — `useCheckout` calls `services/checkout.ts` on valid entry, retry and explicit confirmation. TanStack Query isolates checks from the detail cache. One Axios GET per unique ID uses the detail service, a timestamp query parameter, Zod and an ID match. No polling or automatic retry. Successful siblings reconcile together, even on partial failure. Detail cache entries are marked stale without refetching. Unmount cancels checks.
- **Review** — Lazy-loaded `CheckoutSteps` keeps React Hook Form as the only shipping state. The resolver trims four fields. The review uses the normalized values and a reference to the verified reducer array. A different cart invalidates it. A synchronous lock and disabled controls cover the final request. The hook checks the latest array before reconciliation and reads the committed result afterward. Sufficient stock-only changes can proceed. Price, quantity, title or image changes require a new review. Zero stock and 404 retain lines and block confirmation.
- **Receipt** — `utils/cart.ts` rounds USD units before multiplication. `utils/order.ts` derives the summary and builds an independent UUID and UTC timestamp snapshot. Strict Zod validation checks confirmed status, currency, unique lines, integer cents, count and subtotal. The reducer has no bulk clear action. Only after creation succeeds, the hook batches the existing remove actions and dismisses their transient feedback. Replace navigation passes only the snapshot. `OrderConfirmationPage` validates it against the URL ID without cart writes or order creation.

## Verification

Clean local `develop` at `17e6408` (`v0.7.0`) independently passed **349/349 tests in 20 files** and **8/8 gates** before branch creation. This matches the supplied test count. Prior acceptance and browser figures remain historical.

| Evidence    | Result                                                                                                                                                                                                                                                                                              |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Suite       | **417/417 PASS in 23 files**. Added 68 tests. The existing routing test now asserts safe recovery and rejects an unverified URL ID in place of placeholder text.                                                                                                                                    |
| Gates       | **8/8 PASS** on baseline and final code. `pnpm.cmd run` with `typecheck`, `lint`, `format:check`, `test`, `build`, plus `pnpm.cmd audit` (no known vulnerabilities), `git diff --check` and `git diff --cached --check`.                                                                            |
| Live        | **13/13 required PASS** from `node --experimental-strip-types scripts/verify-live-api.mjs` at 2026-12-26 17:28:44 UTC. Both cross-page checks passed. Optional API-08 remains UNSUPPORTED (23 vs 16). Separate timestamped GET for product 1 returned HTTP 200 and passed schema and ID validation. |
| Unit        | **F** — `tests/unit/schemas/checkout.schema.test.ts` (16). **O** — `tests/unit/order.test.ts` (22).                                                                                                                                                                                                 |
| Integration | **I** — `tests/integration/checkout.test.tsx` (30) uses Strict Mode, mocked Axios responses, deferred requests and storage failures. Existing cart, routing and discovery suites ran in full.                                                                                                       |

### Browser evidence

**30/30 PASS** in isolated headless Chrome 159.0.8154.113 on Windows. A temporary localhost server served the production build. Intercepted product and category responses allowed controlled prices, stock and failures. Live checks above ran separately.

| Smoke IDs     | Observations                                                                                                                                                                                                                                               |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B01–05        | Direct empty checkout, listing to detail, add, quantity increase and navigation to checkout with a fresh GET despite a warm cache.                                                                                                                         |
| B06, B12, B22 | Shipping, review and receipt at 1440, 1024, 768, 375 and 320 px. Summary alongside at 1024 and above, stacked below that breakpoint. No horizontal overflow in 15 measurements. Inspected desktop and narrow screenshots.                                  |
| B07–11, B13   | Tab focus with a 3 px outline, Enter on blank fields, correction, normalized review, edit and two $2.35 units totaling $4.70. Chrome's accessibility tree exposed four named invalid fields with associated DOM errors.                                    |
| B14–17        | Price moved to $3.10, then stock fell to one and zero. A new review was required. Restock, offline failure, retry and preserved input worked.                                                                                                              |
| B18–21, B23   | Rapid triple activation issued one final GET. Receipt ID, simulation notice, total and heading focus verified. Stored cart emptied and badge reset. No shipping data in history state or web storage. Intercepted traffic used GET without request bodies. |
| B24–28        | Reload retained the receipt. Back returned to the empty cart. Forward, Continue Shopping, direct URL and stateless reload worked without repeating the order.                                                                                              |
| B29–30        | Double-click on Review stayed on review. Tab and Enter reached confirmation and returned to shopping.                                                                                                                                                      |

Chrome sRGB text contrast samples against rendered backgrounds were 14.62:1 for labels, 6.42:1 for the alert, 5.25:1 for Review, 17.85:1 for each of the two section headings and 6.83:1 for the total.

**Remediation** — Removed the body minimum width after a 320 px window with a scrollbar overflowed by 15 px. Separated the review and confirmation button positions and ignored trailing clicks after reproducing accidental confirmation. Splitting checkout reduced the initial JS chunk from 536.62 to 490.60 kB. The final browser and regression results include these changes.

## Requirements traceability and acceptance criteria

No original assignment or requirements audit was found in the repository or inspected history. These are project IDs derived from the supplied brief and existing phase reports. Sections 8.1–8.2 and 8.12–8.15 map to the verification, Definition of Done and Git review. The table maps 8.3–8.11 and regression coverage. **41 PASS, 0 FAIL, 0 PARTIAL, 0 BLOCKED, 0 NOT RUN** for this set.

| ID       | Requirement and implementation                                                                 | Evidence                      | Result |
| -------- | ---------------------------------------------------------------------------------------------- | ----------------------------- | ------ |
| P8-AC-01 | CartPage enables checkout for a ready cart                                                     | I, B05                        | PASS   |
| P8-AC-02 | CheckoutPage evaluates restored state before rendering                                         | I, B01                        | PASS   |
| P8-AC-03 | Empty and invalid carts offer recovery                                                         | I, O, B01                     | PASS   |
| P8-AC-04 | Protected storage requires explicit replacement                                                | I, cart tests                 | PASS   |
| P8-AC-05 | Storage failure allows valid memory-only operation                                             | I                             | PASS   |
| P8-AC-06 | Entry check fetches only unique cart IDs                                                       | I, B05                        | PASS   |
| P8-AC-07 | Final check bypasses cached results                                                            | I, B18                        | PASS   |
| P8-AC-08 | Reducer reconciles unchanged and sufficient stock changes                                      | I                             | PASS   |
| P8-AC-09 | Positive stock clamp requires review                                                           | I, B15                        | PASS   |
| P8-AC-10 | Stockout and 404 block without removal                                                         | I, B16                        | PASS   |
| P8-AC-11 | Price and product changes require review                                                       | I, B14                        | PASS   |
| P8-AC-12 | Loading, network, schema and ID errors support retry                                           | I, B17                        | PASS   |
| P8-AC-13 | Stale and abandoned checks cannot apply results                                                | I                             | PASS   |
| P8-AC-14 | ShippingFields registers exactly four required inputs                                          | F, I                          | PASS   |
| P8-AC-15 | Schema trims and rejects blank values                                                          | F, I                          | PASS   |
| P8-AC-16 | Unicode, single names and flexible addresses work                                              | F, I, B10                     | PASS   |
| P8-AC-17 | Email format is checked                                                                        | F, I                          | PASS   |
| P8-AC-18 | Phone formatting and digit limits are checked                                                  | F, I                          | PASS   |
| P8-AC-19 | Inputs have labels, types, required markers and autocomplete                                   | ShippingFields, I, B08        | PASS   |
| P8-AC-20 | Field errors are linked and focus supports correction                                          | I, B07–09                     | PASS   |
| P8-AC-21 | Failed checks retain the form without storing it externally                                    | I, B17, B23                   | PASS   |
| P8-AC-22 | Review shows normalized shipping information                                                   | I, B10                        | PASS   |
| P8-AC-23 | OrderSummary shows products, units and line totals                                             | I, B11                        | PASS   |
| P8-AC-24 | Count and USD totals use shared cent calculations                                              | O, I, B11                     | PASS   |
| P8-AC-25 | Editing preserves and updates values                                                           | I, B13                        | PASS   |
| P8-AC-26 | Changed cart invalidates previous review                                                       | I, B14–15                     | PASS   |
| P8-AC-27 | Explicit confirmation validates form and current cart                                          | F, I, B29                     | PASS   |
| P8-AC-28 | Synchronous lock and disabled state prevent duplicates                                         | I, B18                        | PASS   |
| P8-AC-29 | Latest cart and reconciliation govern submission                                               | I, B14–17                     | PASS   |
| P8-AC-30 | Independent order validates identity, metadata and arithmetic                                  | O, I                          | PASS   |
| P8-AC-31 | Failures preserve items except communicated changes                                            | I, B14–17                     | PASS   |
| P8-AC-32 | Successful removal updates storage and header with failure warning when needed                 | I, B20–21                     | PASS   |
| P8-AC-33 | Only product data is requested and no shipping details leave the form flow                     | I, B23                        | PASS   |
| P8-AC-34 | Receipt validates navigation state and URL ID                                                  | I, B19                        | PASS   |
| P8-AC-35 | Confirmation shows ID, quantities and total                                                    | I, B19                        | PASS   |
| P8-AC-36 | Simulation and no-payment notice is visible                                                    | I, B19                        | PASS   |
| P8-AC-37 | Missing, malformed and mismatched state recover safely                                         | I, routing, B27–28            | PASS   |
| P8-AC-38 | Reload and history never recreate orders or clear a new cart                                   | I, B24–26                     | PASS   |
| P8-AC-39 | Continue Shopping returns to listing                                                           | I, B26, B30                   | PASS   |
| P8-AC-40 | Responsive NovaStore layouts, announcements, focus and keyboard controls                       | I, B06–09, B12, B19, B22, B30 | PASS   |
| P8-AC-41 | Discovery, filters, sort, pagination, detail, cart, persistence and routes regressions checked | Suite, gates, live, B01–05    | PASS   |

## Definition of Done

**15/15 PASS** for the specified Phase 8 checks.

| P8-DOD | Result | Evidence                                                             |
| ------ | ------ | -------------------------------------------------------------------- |
| 01–02  | PASS   | Clean preflight, branch, architecture and business rules above       |
| 03–05  | PASS   | Navigation AC 01–05, revalidation 06–13, shipping 14–21              |
| 06–09  | PASS   | Review 22–26, submission 27–33, receipt 34–39, clearing and badge 32 |
| 10–11  | PASS   | Regression AC 41, 417 tests, eight gates and 13 required live checks |
| 12–13  | PASS   | B01–30 and AC 40 cover browser, responsive and accessibility checks  |
| 14–15  | PASS   | Brief mapped to 41 criteria, single report and final Git review      |

## Limitations and assumptions

- Cart data remains latest-known. The cart alone makes no automatic refresh requests on reload. Client checks cannot reserve inventory or ensure transactional consistency. A storage write failure can leave an older cart on disk. The warning remains visible.
- The phone rule accepts 7–15 digits, optional leading plus and common separators. This project assumption accommodates local and international formats. Format checks establish no ownership. UUID generation requires browser Web Crypto on localhost or HTTPS. A receipt is available only when matching history state survives.
- Earlier Phase 3 evidence and knowledge-check exceptions, Phase 4 numeric stock traceability and Phase 5 responsive, accessibility and browser scope exceptions remain unchanged. Chrome still reported the historical missing `/favicon.ico` alongside the deliberate offline request.
- **NOT RUN** — actual screen-reader speech and other browser engines. These are supplemental to the specified browser checks. No full WCAG claim. To verify, run `pnpm.cmd run dev`, open the printed localhost URL with NVDA and Chrome or Firefox, add a product, open checkout and press Enter on a blank field. Listen for the focused name and error. Tab through sample values, review, edit, confirm and follow Continue Shopping. Verify heading changes, product amounts and simulation notice are announced. Repeat at 320 px and check for horizontal scrolling.

## Git review

Local `feat/phase-8-checkout-order-confirmation` from `develop`. Reviewed seven modified and twelve new files including this report. Changes cover checkout, confirmation, shared cart calculations, fresh detail reads, the overflow fix and tests. No dependency, lockfile, secret, personal record, debug logging, temporary fixture or unrelated change found. No staged changes, commit, merge, push, tag or branch deletion.

Proposed commit: `feat(checkout): add two-step checkout and simulated order confirmation`
