# Mini E-Commerce assignment compliance audit

**29 December 2026 · Asia/Bangkok (UTC+7) · Independent review of Sections 1–6**

## A. Executive Summary

**Verdict — NOT FULLY COMPLIANT.** Hold submission for two targeted corrections. Of 102 applicable mandatory requirements, 94 passed and 8 were partial. Verified compliance is **92.16%** with **100% verification coverage**. There were no outright failures, blocked checks, unrun requirements or exclusions within the mandatory inventory.

| Assignment blocker                         | What the shopper experiences                                                                                                                                                            | Minimum action                                                                                                 |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| ASSIGN-AUDIT-001 · P2 · seven partial rows | After the app learned a product cost $12.00 and had zero stock, a cached view again offered five units at $10.00. Add succeeded and persisted a unit. Fresh checkout stopped the order. | Keep the latest known price and stock consistent across catalog, detail and checkout, including after removal. |
| ASSIGN-AUDIT-002 · P3 · one partial row    | Transaction amounts have cents. Policy text shows `$100` and `$20`.                                                                                                                     | Format the threshold and discount cap to two decimals everywhere.                                              |

The complete live production purchase succeeded. All 435 tests, eight quality gates and 13 required live API checks passed. The existing suite missed the two cases above. No backend, payment service or redesign is needed. The two blockers concern assignment compliance. Neither stopped the verified normal purchase.

## B. Audit Scope and Methodology

- Compared [the Vietnamese assignment](project-requirements.md) line by line with the supplied English baseline. Sections 1–6 agree in substance, including endpoint purposes and client storage. The prompt makes the client order model, reference-only cart endpoint and verification scenarios more explicit. The original groups several obligations per bullet. Section L separates them. The prompt governs.
- Excluded Sections 7 and 8 from scoring and review. No visual similarity score, optional feature credit, server persistence requirement, prescribed payment integration or numerical card stock requirement.
- Built an inventory from the obligations, traced the five handoffs in the objective, then verified the functional, business, technology, API and engineering requirements. Evaluated repeated obligations in their assigned sections. Separated request races from reuse of stale data. Counted test samples, viewports and library alternatives only as evidence.
- Favored browser behavior, current test execution, live GET results and source/configuration in that order. Used clean browser contexts, synthetic shipping data, real catalog data for normal paths and isolated response fixtures for transitions and failures. Ran the existing gates and repeated the purchase, viewport, keyboard and failure checks on a fresh production build. Prior reports informed historical context only.
- Tested Chrome 159.0.8154.113 on Windows using existing external Playwright Core 1.66.1. No other engine, physical device, actual speech output, dedicated browser zoom test or full WCAG assessment. Reflow was sampled down to 320 CSS pixels. Live data and generated IDs can change. Stock movement was simulated in the browser. No provider data was changed.

### Interpretation

Name search must find products by name. Broader provider matches are permitted. The primary search box debounces, and the header form submits explicitly. A removed or newly unavailable item may remain visible for recovery if purchase is blocked. **A new add against a stockout the app already observed is a violation.** This does not assume continuous polling or a stock reservation. The two-decimal clause is unqualified in the prompt, so it covers displayed USD thresholds and caps as well as prices and totals. Even if limited to transactional amounts, the stock defect still prevents submission.

## C. Repository Baseline

| Item            | Observed baseline                                                                                                                                                                                                                      |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workspace       | `D:\FE2\mini-ecommerce`                                                                                                                                                                                                                |
| Branch and HEAD | `refactor/stitch-ui-alignment` · `19264b81f7580f7133cf22c564886a7c6e2ec516`                                                                                                                                                            |
| History         | HEAD is the UI refactor after `b0b3fe3` (integration), `feae460` (checkout) and `17e6408` (cart). Tags v0.3.0 through v0.9.0 at minor intervals. `git describe --tags --always` returned `v0.9.0-1-g19264b8`. HEAD has no release tag. |
| Before audit    | `git status --porcelain=v1 --untracked-files=all` empty. No staged, unstaged or untracked changes.                                                                                                                                     |
| Package         | Private `mini-ecommerce@0.0.0`, ESM. Node 26.13.1, pnpm 12.23.0, pnpm lockfile format 9.0. PowerShell blocked the .ps1 shim, so commands used `pnpm.cmd`.                                                                              |
| Scripts         | `dev`, `build`, `lint`, `preview`, `format`, `format:check`, `typecheck`, `test`, `test:watch`. Skipped the repository-wide writer and interactive watch mode.                                                                         |
| Configuration   | Ignored .env matched .env.example by SHA-256. Public VITE_API_BASE_URL points to https://dummyjson.com. Vite loads React and Tailwind, aliases @ to src, and configures jsdom with tests/setup.ts.                                     |
| Code and tests  | React/TypeScript SPA, Router, Axios, Query, Context with reducer, Tailwind, React Hook Form and Zod. Seven integration and 16 unit test files under tests/. See G, I and J.                                                            |
| Documentation   | README, assignment, phase records through the UI refactor, Postman collection/environment and design materials present. No prior result was imported into the matrix.                                                                  |

## D. Section 1 — Project Objective

**5/5 passed.** In Chrome, opened /, followed the redirect to /products, selected Essence Mascara Lash Princess, opened /products/1, changed 1 to 2 and added it. Opened the cart, increased to 3, applied JUNIOR10 on production, proceeded to checkout, filled all four fields, reviewed and explicitly confirmed. The UUID appeared on the confirmation route and receipt. The badge disappeared, persisted items became empty, and reload followed by /cart showed an empty cart. Only product and category GETs were needed. Section K records IDs, amounts and network observations.

## E. Section 2 — Mandatory Functionality

### E1. Catalog and recovery

Compared all 12 first-page cards against the live response. All names, formatted prices, one-decimal ratings, image alternatives and availability states matched. Scrolled each lazy thumbnail into view and decoded it. The first image was 300 pixels wide. ID 1 showed $9.99, 2.6 out of 5 and In stock with 99 units. A fresh zero-stock fixture displayed Out of stock and disabled Add. Cached price and status have the exception in M.

Held the listing request for 750 ms and observed the busy loading group. HTTP 400 produced “Products could not be loaded” and Try again. Releasing interception and retrying restored 12 live cards out of 194. An empty HTTP 200 collection showed zero results and “No products found”. A separate category HTTP 400 disabled the selector and offered Retry. Live retry re-enabled it.

### E2. Discovery and URL evidence

Compared browser card IDs and associated prices with an independently fetched 194-product collection and the complete phone search. Matched price ordering across page boundaries. Equal-price items can have different valid ID orderings between remote sorting and local composition.

| Action                              | Observed URL after /products                                                                                           | Observed results                                                                                                      |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Initial, Next, Previous             | no query → `?page=2` → no query                                                                                        | IDs 1–12 → 13–24 → 1–12                                                                                               |
| Ascending, Next                     | `?sortBy=price&order=asc`, then append `&page=2`                                                                       | $0.79–$2.99, then $3.49–$5.99                                                                                         |
| Descending, Next                    | `?sortBy=price&order=desc`, then append `&page=2`                                                                      | $36,999.99–$8,999.99, then $8,999.99–$1,399.99. Distinct IDs at tie.                                                  |
| Choose smartphones, Next, reverse   | `?category=smartphones&sortBy=price&order=desc`, append `&page=2`, then `?category=smartphones&sortBy=price&order=asc` | 12 + 4 of 16, then page 1 starting at $149.99                                                                         |
| Reset and type phone                | no query → `?q=phone`                                                                                                  | 23 candidates including every one of the eight titles containing phone. Header submission added `#catalog`.           |
| Sort search, Next                   | `?q=phone&sortBy=price&order=desc`, then append `&page=2`                                                              | 12 + 11, matching full-set sort                                                                                       |
| Add category and advance            | `?q=phone&category=smartphones&sortBy=price&order=desc`, then append `&page=2`                                         | 16 matches. First page began 123, 124, 133. Second page IDs 134, 125, 121, 128 at $249.99, $249.99, $199.99, $149.99. |
| Back, Forward, reload, direct visit | Combined query without page, then with page=2 on all three restores                                                    | 12 → 4 → same 4 → same 4. Controls restored. Production names were Vivo S1, Oppo A57, iPhone 5s and Realme C35.       |
| Clear search                        | `?category=smartphones&sortBy=price&order=desc`                                                                        | Search empty, category and order retained, first page                                                                 |
| Exact title and no match            | `?q=Essence+Mascara+Lash+Princess`, then `?q=zzzauditnothing999`                                                       | ID 1 only, then zero with reset action                                                                                |
| Supplementary invalid input         | `?category=%25&page=-1&sortBy=oops&order=abc&q=%20%20` and `?category=nonexistent&page=5`                              | Both returned to /products, 194 total                                                                                 |

### E3. Detail and quantity

Direct /products/1 and card navigation showed the decoded, named image, specific description, $9.99 and 99 available. Selecting the second image updated its pressed state. /products/abc, /products/-1, /products/0 and /products/1.5 returned “Invalid product ID” without API calls. /products/999999 returned HTTP 404 and “Product not found”. A controlled 400 offered retry. Recovery to stock zero showed zero selectable units and disabled Add. No hang or crash.

With stock five, Decrease was disabled at one and Increase at five. After adding four, the selector offered only one more. Adding it disabled Add. See F for direct reducer checks and M for the older-detail exception.

### E4. Cart, storage and later stock changes

- Added live IDs 1, 1 and 2. Two lines held 2 × $9.99 and 1 × $19.99. Count 3, subtotal $39.97, shipping $5.00 and payable $44.97 survived reload. Decrement to one disabled further decrease. Removal showed the product name and reduced the count to one, then emptied the cart.
- In a disposable origin, seeded `mini-ecommerce-cart` with version 1 items containing productId, title, price, thumbnail, quantity and stock. Broken JSON and version 3 produced a recovery warning. Direct checkout required explicit replacement. Replacement wrote an empty version 1 envelope. Invalid and duplicate quantities are detailed in F.
- Persisted positive ID 999999 produced a live 404 at checkout with removal/retry guidance. Reducing stock from five to two at confirmation clamped four requested units to two, repriced to $24.98 and required review again. A second change to zero prevented confirmation. The unavailable line retained its requested quantity and a warning that totals included it. Checkout was disabled.
- A production reload with ID 134 preserved the item, while the in-memory coupon reset and $229.99 returned to $249.99. The assignment requires cart contents to persist. It does not specify coupon persistence.

### E5. Checkout, validation and confirmation

`schemas/checkout.schema.ts` trims required strings, checks email syntax and accepts 7–15 phone digits with specified punctuation and an optional leading plus. No country-specific rule or minimum address length was added to the audit. `ShippingFields.tsx` and `Input.tsx` connect labels, aria-invalid and error descriptions.

| Browser attempt                                        | Actual behavior                                                                                                                                                                         |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All blank                                              | Four linked errors, focus on full name                                                                                                                                                  |
| Omit one field at a time, then repeat with spaces only | Eight rejected attempts. In each, only the affected field was flagged and focused.                                                                                                      |
| Email `bad@` and phone `12x` separately                | Two rejected attempts with email and phone guidance                                                                                                                                     |
| Direct empty /checkout                                 | Empty message, no Review or Confirm controls                                                                                                                                            |
| Valid synthetic values                                 | Alex Sample, alex@example.com, +1 202 555 0146, 12 Example Street, Demo City. Review displayed the values. Edit retained them. Explicit confirmation succeeded.                         |
| Controlled unavailable or malformed product            | Production 404 on entry and again at final confirmation blocked review or completion. HTTP 200 with only an ID also blocked. A valid retry restored the form. ID 101 stayed in storage. |

All 11 invalid form attempts preserved the cart and withheld confirmation. A double click with delayed verification produced one receipt and two checks total, one at entry and one at confirmation. The order schema validates unique lines, amounts, count, UUID, timestamp and status. A direct receipt URL without matching history state safely showed “Order details unavailable” and preserved the newer cart.

## F. Section 3 — Business Rules

### Quantities and guards

Called the actual reducer through Vite, drove browser controls and separately seeded storage. The following tests used stock 5. The starting quantity for an update was 4.

| Requested | Add to empty cart | Update | Reload from storage              |
| --------- | ----------------- | ------ | -------------------------------- |
| 0         | Rejected          | Kept 4 | Dropped, warned                  |
| 1         | 1                 | 1      | 1, ready                         |
| 5         | 5                 | 5      | 5, Increase disabled             |
| 6         | Rejected          | Kept 4 | Clamped to 5, warned and blocked |
| −1        | Rejected          | Kept 4 | Dropped, warned                  |
| 1.5       | Rejected          | Kept 4 | Dropped, warned                  |

Adding 2 to 4 rejected the entire change. Adding 1 to 4 produced one line of 5. Restoring duplicate quantities 4 and 2 merged to 5 with a recovery gate. These checks validate the reducer against its supplied stock. ASSIGN-AUDIT-001 shows how it can receive a superseded value. Empty and invalid order attempts are in E5.

### Pricing execution

Imported `calculatePricing` from `src/utils/pricing.ts` directly with Node type stripping. Passed integer cents and compared the returned discount, shipping and payable cents with independently specified expectations. All amounts below are USD. The expected and observed columns use **discount / shipping / total** in that order.

| Subtotal | Code     | Expected              | Observed              | Result |
| -------: | -------- | --------------------- | --------------------- | ------ |
|     0.01 | None     | 0.00 / 5.00 / 5.01    | 0.00 / 5.00 / 5.01    | PASS   |
|    50.00 | None     | 0.00 / 5.00 / 55.00   | 0.00 / 5.00 / 55.00   | PASS   |
|    50.00 | JUNIOR10 | 5.00 / 5.00 / 50.00   | 5.00 / 5.00 / 50.00   | PASS   |
|    99.99 | None     | 0.00 / 5.00 / 104.99  | 0.00 / 5.00 / 104.99  | PASS   |
|    99.99 | JUNIOR10 | 10.00 / 5.00 / 94.99  | 10.00 / 5.00 / 94.99  | PASS   |
|   100.00 | None     | 0.00 / 0.00 / 100.00  | 0.00 / 0.00 / 100.00  | PASS   |
|   100.00 | JUNIOR10 | 10.00 / 0.00 / 90.00  | 10.00 / 0.00 / 90.00  | PASS   |
|   100.01 | None     | 0.00 / 0.00 / 100.01  | 0.00 / 0.00 / 100.01  | PASS   |
|   150.00 | JUNIOR10 | 15.00 / 0.00 / 135.00 | 15.00 / 0.00 / 135.00 | PASS   |
|   199.99 | JUNIOR10 | 20.00 / 0.00 / 179.99 | 20.00 / 0.00 / 179.99 | PASS   |
|   200.00 | JUNIOR10 | 20.00 / 0.00 / 180.00 | 20.00 / 0.00 / 180.00 | PASS   |
|   250.00 | JUNIOR10 | 20.00 / 0.00 / 230.00 | 20.00 / 0.00 / 230.00 | PASS   |
|    50.00 | bad      | 0.00 / 5.00 / 55.00   | 0.00 / 5.00 / 55.00   | PASS   |
|   100.05 | JUNIOR10 | 10.01 / 0.00 / 90.04  | 10.01 / 0.00 / 90.04  | PASS   |

- Shipping uses the merchandise subtotal before discount. The $100.00 case stays free at $90.00 payable. At $50.00, the discount is $5.00 on merchandise alone. No assumption about shipping display on an empty cart.
- Browser fixture at $50.00 per unit showed $55.00 for invalid NONE, $50.00 with JUNIOR10 and $55.00 after removal. Reapplying and increasing quantity through 2, 3, 4 and 5 produced $90.00, $135.00, $180.00 and $230.00. Cart, shipping, review and receipt `6e53d135-42fc-4c83-ab1a-612973ab0e5a` agreed on $230.00.
- `utils/cart.ts:33–51` rounds each USD unit to two digits with Intl before converting to integer cents, multiplying and summing. The suite verifies two units of 1.005 give 202 cents. `utils/pricing.ts:4–15` rounds the positive 10% discount once with Math.round, half cents up, capped at 2,000 cents. Total equals subtotal minus discount plus shipping. This consistent policy is permitted.
- Integer cents avoid accumulating binary fractional dollars. JavaScript safe-integer limits still apply to extreme inputs. `utils/order.ts` guards aggregate safe integers and the order schema recomputes invariants. No arithmetic mismatch observed. `utils/format-price.ts` and `PriceBreakdown.tsx` render two-decimal transactional USD including $0.00. Static policy amounts bypass the formatter (M).

## G. Section 4 — Technology Requirements

Checked package.json, lockfile importers, `pnpm.cmd list --depth=0`, actual call sites and execution. All eight mandatory choices passed.

| Mandatory ID | Installed or observed         | Use                                                                                                                                                    |
| ------------ | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TECH-001     | React and React DOM 19.3.1    | main.tsx mounts AppProviders and App through createRoot                                                                                                |
| TECH-002     | TypeScript 6.0.3              | TS/TSX, typed contracts and successful project build                                                                                                   |
| TECH-003     | Vite 8.4.3                    | vite.config.ts, development, build and preview                                                                                                         |
| TECH-004     | react-router-dom 7.18.7       | BrowserRouter, AppRoutes, links, history and dynamic IDs                                                                                               |
| TECH-005     | Axios 1.22.0                  | api/axios-instance.ts creates client, product and category services perform GETs                                                                       |
| TECH-006     | Git                           | Tracked source, current ref and history in C                                                                                                           |
| TECH-007     | Tailwind CSS 4.3.5 and CSS    | Vite plugin, index.css theme and grids measured in K                                                                                                   |
| TECH-008     | React Context plus useReducer | CartProvider initializes readCart, runs cartReducer and exposes shared state via CartContext. Installed Zustand is unnecessary to this implementation. |

| Recommended ID | Technology                   | Result      | Evidence                                                              |
| -------------- | ---------------------------- | ----------- | --------------------------------------------------------------------- |
| REC-001        | React Hook Form 7.93.0       | IMPLEMENTED | CheckoutSteps useForm and ShippingFields register                     |
| REC-002        | Zod 4.6.7                    | IMPLEMENTED | zodResolver, checkoutSchema, storage, response and receipt validation |
| REC-003        | TanStack React Query 5.108.7 | IMPLEMENTED | QueryProvider, useProductListing and checkout fetchQuery              |
| REC-004        | Vitest 5.1.2                 | IMPLEMENTED | Executed suite in J                                                   |

## H. Section 5 — Mock API

Base URL **https://dummyjson.com**. Cross-checked the [product documentation](https://dummyjson.com/docs/products) and [cart documentation](https://dummyjson.com/docs/carts) against current GETs. Live values govern the observations. In the table, **P** denotes `src/services/product.service.ts`, **C** denotes `src/services/category.service.ts` and **collection** means a JSON object with products[], total, skip and limit. All positive examples below returned HTTP 200.

| Operation and assignment reference        | Actual GET or pattern                                                     | Code                               | Response and observed result                                                                       | Status         |
| ----------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------- | -------------- |
| Listing · `/products?limit=12&skip=0`     | Same                                                                      | P38–50, 129–171                    | Collection, 12 of 194                                                                              | PASS           |
| Pagination · same list reference          | `/products?limit=12&skip=12`                                              | P129–138, product-listing-state.ts | Collection, IDs 13–24, skip = 12 × (page − 1)                                                      | PASS           |
| Detail · `/products/:id`                  | `/products/1`, checkout adds `?_=<timestamp>`                             | P52–70, services/checkout.ts       | Product object with matching ID, title, images, description, price, rating and stock               | PASS           |
| Search · `/products/search?q=phone`       | `/products/search?limit=12&skip=0&q=phone`                                | P72–96                             | Collection, 12 of 23, exact name also worked                                                       | PASS           |
| Categories · `/products/categories`       | Same                                                                      | C7–11                              | 24 objects with slug, name and url                                                                 | PASS           |
| Filter · `/products/category/:slug`       | `/products/category/smartphones?limit=12&skip=12&sortBy=price&order=desc` | P98–121                            | Collection, four remaining smartphones                                                             | PASS           |
| Sort · `/products?sortBy=price&order=asc` | `/products?limit=12&skip=0&sortBy=price&order=asc`, also desc and skip 12 | P129–171                           | Collections, global price sequence in E2. Bare reference returned 30 starting with Lemon.          | PASS           |
| Combined search and category              | `/products/search?limit=0&skip=0&q=phone`                                 | P140–167                           | Validates full unique set, filters 23 to 16, orders by price with ID tie break, then slices 12 + 4 | PASS           |
| Cart reference · `/carts/1`               | Independent GET only                                                      | cart-storage.ts, CartProvider.tsx  | Reference object with 4 products, userId, totals and counts. Application manages its own cart.     | Reference only |

The separate verifier `node --experimental-strip-types ./scripts/verify-live-api.mjs` exited 0 at 08:51:42 UTC. **13/13 required passed**, no malformed or assertion failures. API-01 through API-07, API-09 through API-11, both CROSS-PAGE checks and NEGATIVE-404 ran. The negative ID 999999999 correctly returned 404. The script checks status, JSON, content type and schemas for positive calls. The search probe API-03 alone has no semantic assertion, so E2 independently checks title hits. `cross-page-api-checks.mjs` checks counts, skip, actual returned limit, stable total, unique IDs and descending order within and across pages. Category pages held 12 + 4, search 12 + 11.

**Optional verifier API-08 was UNSUPPORTED** (ASSIGN-AUDIT-004). Its two 200 responses yielded 23 combined versus 16 independently filtered. This probe is distinct from this report’s API-008 price ordering row. The app uses the working client-side composition. Neither cart nor demo order depends on remote writes.

## I. Section 6 — Technical Requirements

### Organization and contracts

Paths are under src/ unless specified. AppRoutes dispatches to pages/ for listing, detail, cart, checkout, confirmation and missing routes. components/ contains shared controls, product cards and checkout summaries. The gallery is local to ProductDetailPage. services/ isolates Axios, response validation, storage and fresh product checks. hooks/ separates query selection and checkout transitions. types/ holds API, category and product contracts. utils/ holds URL parsing, money, order creation and reducer logic.

- `types/api.types.ts` supplies PaginationParams and SortOrder. Product, ProductsResponse and Category are inferred from schemas. Services fetch unknown data before validation. QuantityProps limits adjustments to +1 or −1. CartState and CartAction, ShippingInfo, the CheckoutState union, Order and OrderSummaryData define state boundaries.
- tsconfig.app.json covers src and tests with strict, noUncheckedIndexedAccess, unused locals and parameters, noEmit and ES2023. The Node config covers vite.config.ts separately. No explicit `any` or suppression directives found in application TS/TSX. The select cast is constrained by rendered options and the non-null indexing in checkout follows the mapped request order.
- Pricing arithmetic is centralized. Repeating product snapshot selection in cards and detail matters for finding 001. The listing page handles several filter and navigation responsibilities, with parsing and retrieval already separate. Three older product hooks are exercised in tests while the page uses useProductListing. No architectural change is required by the assignment.

### Asynchronous behavior and URL identity

`ProductListPage.tsx` cancels pending timers on commits, history changes and unmount. Typed drafts replace the current entry after 400 ms. Explicit filter and page actions navigate to serialized parameters. Invalid values are normalized, and unknown categories or excessive pages are corrected. E2 shows the observed URL sequence. `productKeys.listing(state)` includes search, category, sort and page. Detail keys carry the ID. Query functions forward AbortSignal to Axios. The client timeout is 10 seconds with at most one eligible transient query retry. Checkout uses separate keys, cache-busting reads, an identity check against current items and an in-flight lock.

| Controlled production sequence                               | Browser evidence                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Type alpha with 24 ms between keys, then beta after A starts | No request after 200 ms. One alpha request about 404 ms after typing finished. Held A for 1,150 ms and B for 50 ms. B started 495 ms after A. B fixture finished at +559 ms, A at +1,153 ms. Browser canceled A. Both observations showed beta item 0 at `?q=beta`, no alert. Clear restored unfiltered results. |
| Beauty then groceries                                        | Groceries started 145 ms later and returned first. Beauty canceled. Groceries remained before and after the delayed release.                                                                                                                                                                                     |
| Next then Back while page 2 pending                          | skip=12 canceled, first page remained after the delayed fixture finished                                                                                                                                                                                                                                         |
| Search escape and navigate away                              | Search canceled, /cart stayed empty without an alert                                                                                                                                                                                                                                                             |

The late fixture completed on the interception side. The browser had aborted the obsolete transport. The existing test in `tests/integration/product-listing.test.tsx:727` also resolves an obsolete mocked promise. **Race handling passed.** An older successful response in another still-fresh cache entry could nevertheless replace newer facts in the UI. This independent case makes ENG-012 partial.

### Semantics and basic accessibility

MainLayout supplies the skip link, header, main outlet and footer. Navigation landmarks, one h1 per tested view, native links, buttons, forms, lists, headings and definition lists convey structure. Checked explicit or wrapping labels, the named header search, category radios, the search and sort controls, coupon and all shipping fields. Product images carry product names. Decorative branding, the hero and redundant compact thumbnails use empty alt text. Gallery controls identify image number and product. No missing alt attribute or unnamed input, textarea or select was found on the 30 production renders. Keyboard details and the supplementary label mismatch are in K and M.

## J. Automated Tests and Quality Gates

The following gates ran on the clean application baseline before report creation.

| Actual command              | Exit | Current result                                                         |
| --------------------------- | ---: | ---------------------------------------------------------------------- |
| `pnpm.cmd run typecheck`    |    0 | PASS · tsc -b --pretty                                                 |
| `pnpm.cmd run lint`         |    0 | PASS · ESLint, no diagnostics                                          |
| `pnpm.cmd run format:check` |    0 | PASS · all matched files                                               |
| `pnpm.cmd run test`         |    0 | PASS · 23/23 files, 435 total, 435 passed, 0 failed, 0 skipped, 9.76 s |
| `pnpm.cmd run build`        |    0 | PASS · tsc -b and Vite, 2,506 modules, no build warnings               |
| `pnpm.cmd audit`            |    0 | PASS · no known vulnerabilities reported in this run                   |
| `git diff --check`          |    0 | PASS · no whitespace diagnostics                                       |
| `git diff --cached --check` |    0 | PASS · no staged whitespace diagnostics                                |

**8/8 supplementary gates.** Vitest printed an environment setup hint for 23 jsdom creations, 55% of tracked time. Isolation was unchanged. The test count exceeds the older 429 baseline by six. It is distinct from prior manually grouped integration checks.

| Evidence inspected                                                                                         | What it tests and what still needed independent checks                                                                                                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| tests/unit/cart.test.ts and integration/cart.test.tsx                                                      | Reducer limits, storage damage, duplicates, live update subscription and removal. No direct regression found for removing a reconciled line and reusing the older catalog.                                                                                                    |
| tests/unit/order.test.ts and integration/checkout.test.tsx                                                 | Cent rounding, invalid totals, shipping, review changes, stockout, navigation cancellation, placement failure, double submit, snapshot recovery and storage failures. Independent 14-case table adds exact requested boundaries.                                              |
| integration/product-listing.test.tsx, ProductDetailPage.test.tsx, product-query.test.tsx and unit services | Loading, retry, image fallback, debounce, page limits, history, cancellation, slug and sort parameters. No direct test found for navigating between differently aged detail and list caches without a cart line.                                                              |
| routing.test.tsx, phase-3-ui.test.tsx, schema and utility tests                                            | Route recovery, UI controls, invalid payloads and parsing. The suite lacks direct production browser coverage for real layout, focus through the entire purchase, live title recall, visible policy currency and header visible-name parity. K and E supply current evidence. |

## K. Browser and Production Verification

Used isolated headless Chrome, local development on 127.0.0.1 port 5274 and production on port 4274. After the fresh build, the first preview start exited 1 because an existing preview occupied the Vite project lock at port 48179. Started a separate instance with `pnpm.cmd run preview --host 127.0.0.1 --port 4274 --strictPort --bypass-lock`. Both audit servers were stopped after verification. The pre-existing instance was left alone.

### Purchases observed

| Run                       | Data and totals in cart, checkout, review and confirmation | Actual receipt ID                      |
| ------------------------- | ---------------------------------------------------------- | -------------------------------------- |
| Development, live         | ID 1 × 3, $29.97 + $5.00 = $34.97                          | `715651d0-2515-49ea-8dc3-0f9ad2048767` |
| Production, live          | ID 1 × 3, $29.97 − $3.00 + $5.00 = **$31.97**              | `2b1450d9-4a7f-4e81-88d3-667f18dca3f0` |
| Production, responsive    | ID 1 × 2, $19.98 + $5.00 = $24.98                          | `0d85beaa-9b31-4c4f-93e0-b1fe6112bf83` |
| Production, keyboard only | Beauty and mascara → ID 1 × 3, $34.97 payable              | `edeeeb21-a4c2-4507-a19c-02e42e6fefc5` |

On the main production run, the route was `/order-confirmation/2b1450d9-4a7f-4e81-88d3-667f18dca3f0`. The header link reset to Cart, storage held `{"version":1,"items":[]}`, and reload did not revive the items. The five API GETs were categories, first page, detail and two timestamped detail checks, all 200. No order, payment or shipping submission request occurred.

### Production responsive sample

Viewed captures and measured document width, horizontal control bounds, headings and names at each size. Resized the live journey at each step, exercised menu, thumbnails and quantity controls, and checked the main action was reachable at every size. Completed transitions at 320 px in this run. The matrix samples six views within one purchase.

| CSS viewport | Listing   | Detail       | Cart         | Shipping        | Review          | Receipt         | Document width on all six |
| ------------ | --------- | ------------ | ------------ | --------------- | --------------- | --------------- | ------------------------: |
| 320 × 640    | 1 column  | Stacked      | Stacked      | Stacked         | Stacked         | Wrapped ID      |                       320 |
| 375 × 812    | 1 column  | Stacked      | Stacked      | Stacked         | Stacked         | Wrapped ID      |                       375 |
| 768 × 900    | 3 columns | Stacked      | Full row     | Stacked summary | Stacked summary | Stacked summary |                       768 |
| 1024 × 900   | 3 columns | Side by side | Side summary | Side summary    | Side summary    | Side summary    |                      1024 |
| 1440 × 900   | 4 columns | Side by side | Side summary | Side summary    | Side summary    | Side summary    |                      1440 |

**30/30 fit.** No page-wide overflow or sampled control extending beyond the viewport. The quick-category strip scrolls internally and the selector exposes all categories. Product images, totals, fields and confirmation were readable. Header notices reported add, quantity change and removal. Invalid code and checkout errors appeared inline. Alerts and retry covered API failures. Confirmation provided an explicit success message.

### Keyboard, scan and diagnostics

- Used Tab to reveal Skip to content and Enter to focus main. ArrowDown selected Beauty. Tab and Shift+Tab moved between category and search. Typed mascara and pressed Enter. Activated the product link, increased with Space, added with Enter, opened the cart, increased again, opened checkout, typed in all four fields, reviewed and confirmed using the keyboard. Review and receipt headings received focus. At 320 px, Escape closed the menu and restored its trigger.
- Observed blue 3 px outlines on links and buttons after transitions, a search container ring and field focus shadows. axe-core 4.14.1 ran on the 30 production views with wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa and best-practice tags. The only reported violation type was label-content-name-mismatch on the header submit button in 18 renders. No automated contrast violation was reported. Manual and incomplete checks remain outside any certification.
- Initial sandbox browser networking returned ERR_NETWORK_ACCESS_DENIED. Re-execution with authorized network access succeeded. No uncaught application exceptions or unexpected API failures in successful production journeys. One thumbnail request was canceled during the main run. The responsive and keyboard runs logged no issues. Development Strict Mode and deliberate navigation produced canceled requests. Expected fixtures produced HTTP 400/404 resource errors and a malformed 200 payload. Live missing IDs returned 404. The two stale-data reproductions also ran against the production bundle.

## L. Complete Requirements Traceability Matrix

All rows except REC are mandatory. **Requirement** states the expected behavior in concise form. **Evidence** records the observed behavior and refers to the detailed sections above. IDs with two digits in H belong to the verifier only. A dash means no associated finding.

Methods are **P** production browser, **L** live browser or GET, **F** controlled browser fixture or storage input, **U** direct function execution, **T** repository tests or compiler and **S** source, configuration or Git inspection.

| ID       | Section       | Requirement                                      | Verification Method | Evidence                                                                | Status      | Finding ID       |
| -------- | ------------- | ------------------------------------------------ | ------------------- | ----------------------------------------------------------------------- | ----------- | ---------------- |
| OBJ-001  | 1             | Listing → detail                                 | P                   | K, selected the first card and opened /products/1                       | PASS        | —                |
| OBJ-002  | 1             | Detail → add                                     | P                   | K, set quantity 2 and received an add confirmation                      | PASS        | —                |
| OBJ-003  | 1             | Add → cart                                       | P                   | K, View cart carried both units to /cart                                | PASS        | —                |
| OBJ-004  | 1             | Update → checkout                                | P                   | K, increased to 3 and opened /checkout with 3                           | PASS        | —                |
| OBJ-005  | 1             | Checkout → confirmation                          | P                   | K, valid details and explicit confirmation produced a receipt           | PASS        | —                |
| FUNC-001 | 2             | Listing image                                    | L P                 | E1, 12 decoded thumbnails matched titles                                | PASS        | —                |
| FUNC-002 | 2             | Listing name                                     | L                   | E1, 12/12 titles matched response order                                 | PASS        | —                |
| FUNC-003 | 2             | Listing price                                    | L F                 | E1, correct live, old $10.00 resurfaced after $12.00                    | PARTIAL     | ASSIGN-AUDIT-001 |
| FUNC-004 | 2             | Listing rating                                   | L                   | E1, 12/12 one-decimal ratings matched                                   | PASS        | —                |
| FUNC-005 | 2             | Listing stock status                             | L F                 | E1, zero disabled Add, cached card later offered stock 5 at zero        | PARTIAL     | ASSIGN-AUDIT-001 |
| FUNC-006 | 2             | Listing loading                                  | F                   | E1, busy product grid during delay                                      | PASS        | —                |
| FUNC-007 | 2             | Listing error                                    | F                   | E1, HTTP 400 alert and working retry                                    | PASS        | —                |
| FUNC-008 | 2             | Listing empty                                    | F L                 | E1–2, zero products message and filter reset                            | PASS        | —                |
| FUNC-009 | 2             | Search by product name                           | L                   | E2, exact title found ID 1, phone covered 8/8 title hits                | PASS        | —                |
| FUNC-010 | 2             | Category filter                                  | L                   | E2, 16 smartphones across two pages                                     | PASS        | —                |
| FUNC-011 | 2             | Sort by price                                    | L                   | E2, both directions matched globally sorted prices                      | PASS        | —                |
| FUNC-012 | 2             | Pagination                                       | L                   | E2, Next 13–24, Previous 1–12                                           | PASS        | —                |
| FUNC-013 | 2             | URL-synchronized discovery                       | L P                 | E2, all four parameters restored together                               | PASS        | —                |
| FUNC-014 | 2             | Detail route /products/:id                       | L S                 | E3, direct /products/1 and AppRoutes.tsx                                | PASS        | —                |
| FUNC-015 | 2             | Detail image                                     | L                   | E3, main image decoded and second view selected                         | PASS        | —                |
| FUNC-016 | 2             | Description                                      | L                   | E3, product-specific mascara description                                | PASS        | —                |
| FUNC-017 | 2             | Detail price                                     | L F                 | E3, $9.99 live, $10.00 after a newer $12.00 listing                     | PARTIAL     | ASSIGN-AUDIT-001 |
| FUNC-018 | 2             | Detail stock                                     | L F                 | E3, 99 available live, previous 5 shown after stockout                  | PARTIAL     | ASSIGN-AUDIT-001 |
| FUNC-019 | 2             | Select quantity                                  | F P                 | E3, stepper selected 1 through 5, zero disabled                         | PASS        | —                |
| FUNC-020 | 2             | Handle invalid ID                                | L F                 | E3, four invalid formats rejected and 404 handled                       | PASS        | —                |
| FUNC-021 | 2             | Add product                                      | L P                 | E4, two distinct products added                                         | PASS        | —                |
| FUNC-022 | 2             | Remove product                                   | L                   | E4, removed each line through empty state                               | PASS        | —                |
| FUNC-023 | 2             | Update quantity                                  | L F                 | E4, increments and decrements changed saved quantity                    | PASS        | —                |
| FUNC-024 | 2             | Total item count                                 | L                   | E4, two lines, three units in header and cart                           | PASS        | —                |
| FUNC-025 | 2             | Total price                                      | L P                 | E4 and K, $44.97 and discounted $31.97 totals                           | PASS        | —                |
| FUNC-026 | 2             | Persist via localStorage on reload               | L F                 | E4, reload restored both products and quantities                        | PASS        | —                |
| FUNC-027 | 2             | Full name                                        | P F                 | E5, labeled fullName accepted Alex Sample                               | PASS        | —                |
| FUNC-028 | 2             | Email                                            | P F                 | E5, email accepted alex@example.com                                     | PASS        | —                |
| FUNC-029 | 2             | Phone                                            | P F                 | E5, tel accepted +1 202 555 0146                                        | PASS        | —                |
| FUNC-030 | 2             | Shipping address                                 | P F                 | E5, textarea retained demo shipping address                             | PASS        | —                |
| FUNC-031 | 2             | Validate checkout input                          | F S                 | E5, 11 invalid attempts identified offending fields                     | PASS        | —                |
| FUNC-032 | 2             | Final amount at checkout                         | P F                 | F and K, shipping and review agreed with cart                           | PASS        | —                |
| FUNC-033 | 2             | Simulated confirmation page                      | P                   | K, Order confirmed page rendered after review                           | PASS        | —                |
| FUNC-034 | 2             | Order reference                                  | P                   | K, visible UUID matched route                                           | PASS        | —                |
| FUNC-035 | 2             | Clear cart after success                         | P                   | K, badge gone and saved items empty after reload                        | PASS        | —                |
| FUNC-036 | 2             | Desktop layout                                   | P                   | K, 1024 and 1440 layouts fit all six views                              | PASS        | —                |
| FUNC-037 | 2             | Mobile layout                                    | P                   | K, 320 and 375 layouts fit and controls worked                          | PASS        | —                |
| FUNC-038 | 2             | Action feedback                                  | P F                 | E4–5 and K, notices, inline errors and receipt                          | PASS        | —                |
| FUNC-039 | 2             | API error handling                               | F L                 | E1, E3 and E5, scoped alerts, retry and safe blocking                   | PASS        | —                |
| BR-001   | 3             | One cart line per product                        | L F T               | E4, repeated ID 1 merged and duplicate storage recovered                | PASS        | —                |
| BR-002   | 3             | Integer quantity                                 | F T                 | F, fractional add and update rejected                                   | PASS        | —                |
| BR-003   | 3             | Minimum one                                      | F T                 | F, zero and negative rejected, one enabled                              | PASS        | —                |
| BR-004   | 3             | Maximum available stock                          | F T                 | F, 4 + 2 rejected at 5, stale cache allowed 1 at zero                   | PARTIAL     | ASSIGN-AUDIT-001 |
| BR-005   | 3             | Below $100 charge $5                             | U F                 | F, $0.01 through $99.99 samples charged $5.00                           | PASS        | —                |
| BR-006   | 3             | From $100 ship free                              | U F                 | F, free at $100.00 even after $10.00 discount                           | PASS        | —                |
| BR-007   | 3             | JUNIOR10 10% on merchandise                      | U F                 | F, $50.00 yielded $5.00, invalid code yielded zero                      | PASS        | —                |
| BR-008   | 3             | Cap at $20                                       | U F                 | F, $250.00 yielded $20.00                                               | PASS        | —                |
| BR-009   | 3             | Exclude shipping from discount                   | U P                 | F and K, shipping stayed $5.00 with code                                | PASS        | —                |
| BR-010   | 3             | Subtotal − discount + shipping                   | U P                 | F, 14 matching results and consistent receipt                           | PASS        | —                |
| BR-011   | 3             | Two-decimal money                                | P S                 | F, transactional values correct, $100 and $20 in copy                   | PARTIAL     | ASSIGN-AUDIT-002 |
| BR-012   | 3             | Block empty orders                               | F T                 | E5, no review or confirmation with empty cart                           | PASS        | —                |
| BR-013   | 3             | Block invalid checkout                           | F T                 | E5, 11 rejected, contents retained                                      | PASS        | —                |
| TECH-001 | 4             | React                                            | S P                 | G, createRoot mounted the live React tree                               | PASS        | —                |
| TECH-002 | 4             | TypeScript                                       | S T                 | G, TSX and strict compiler passed                                       | PASS        | —                |
| TECH-003 | 4             | Vite                                             | S T                 | G and J, Vite emitted and served dist                                   | PASS        | —                |
| TECH-004 | 4             | React Router                                     | S P                 | G, BrowserRouter and route transitions                                  | PASS        | —                |
| TECH-005 | 4             | Fetch or Axios                                   | S L                 | G and H, Axios GETs with query parameters                               | PASS        | —                |
| TECH-006 | 4             | Git                                              | S                   | C, branch, commit, tags and tracked history                             | PASS        | —                |
| TECH-007 | 4             | CSS, SCSS or Tailwind                            | S P                 | G and K, compiled Tailwind and responsive grids                         | PASS        | —                |
| TECH-008 | 4             | Zustand or Context + useReducer                  | S P                 | G and E4, CartContext and useReducer shared updates                     | PASS        | —                |
| API-001  | 5             | Use DummyJSON                                    | L S                 | H, configured host received application GETs                            | PASS        | —                |
| API-002  | 5             | List products                                    | L                   | H, 12 of 194 returned                                                   | PASS        | —                |
| API-003  | 5             | Page products                                    | L                   | H, skip 0 then 12                                                       | PASS        | —                |
| API-004  | 5             | Fetch detail                                     | L                   | H, /products/1 matched requested ID                                     | PASS        | —                |
| API-005  | 5             | Search products                                  | L                   | H, phone returned 23                                                    | PASS        | —                |
| API-006  | 5             | Retrieve categories                              | L                   | H, 24 category objects                                                  | PASS        | —                |
| API-007  | 5             | Filter category                                  | L                   | H, smartphones returned 16                                              | PASS        | ASSIGN-AUDIT-004 |
| API-008  | 5             | Price ordering                                   | L                   | H, price ordered across pages in both directions                        | PASS        | —                |
| API-009  | 5             | Client-side cart                                 | P S                 | E4 and H, versioned local items without cart writes                     | PASS        | —                |
| API-010  | 5             | Client-side demo order                           | P S                 | K, validated history snapshot without order write                       | PASS        | —                |
| ENG-001  | 6             | Pages                                            | S P                 | I, route pages rendered distinct steps                                  | PASS        | —                |
| ENG-002  | 6             | Components                                       | S P                 | I, shared quantity and price components                                 | PASS        | —                |
| ENG-003  | 6             | Services                                         | S L                 | I, product and checkout services handled GETs                           | PASS        | —                |
| ENG-004  | 6             | Hooks                                            | S P                 | I, useProductListing and useCheckout orchestrated UI                    | PASS        | —                |
| ENG-005  | 6             | Types                                            | S T                 | I, shared API, product and category contracts                           | PASS        | —                |
| ENG-006  | 6             | Utilities                                        | S U                 | I, pricing and URL transformations isolated                             | PASS        | —                |
| ENG-007  | 6             | Clear TS contracts                               | S T                 | I, typed props, actions, responses and orders compiled                  | PASS        | —                |
| ENG-008  | 6             | Async loading                                    | F                   | E1 and E5, busy listing and verification progress                       | PASS        | —                |
| ENG-009  | 6             | Async errors                                     | F                   | E1 and E5, retry on HTTP and invalid payloads                           | PASS        | —                |
| ENG-010  | 6             | Empty states                                     | L F                 | E1 and E4, no products and empty cart                                   | PASS        | —                |
| ENG-011  | 6             | Debounce                                         | F L                 | I, 400 ms timer, one final search                                       | PASS        | —                |
| ENG-012  | 6             | Prevent stale product responses from resurfacing | F S                 | I, obsolete searches canceled, older cached data returned on navigation | PARTIAL     | ASSIGN-AUDIT-001 |
| ENG-013  | 6             | Search URL                                       | L                   | E2, q=phone restored and cleared                                        | PASS        | —                |
| ENG-014  | 6             | Category URL                                     | L                   | E2, category=smartphones restored                                       | PASS        | —                |
| ENG-015  | 6             | Sort URL                                         | L                   | E2, sortBy=price and order=desc restored                                | PASS        | —                |
| ENG-016  | 6             | Page URL                                         | L                   | E2, page=2 restored with four products                                  | PASS        | —                |
| ENG-017  | 6             | Back                                             | L                   | E2, Back restored combined first page                                   | PASS        | —                |
| ENG-018  | 6             | Forward                                          | L                   | E2, Forward restored combined second page                               | PASS        | —                |
| ENG-019  | 6             | Enforce stock                                    | F T                 | E4, guards clamp current snapshots but stale adds survive               | PARTIAL     | ASSIGN-AUDIT-001 |
| ENG-020  | 6             | Malformed localStorage                           | F T                 | E4, broken JSON protected until replacement                             | PASS        | —                |
| ENG-021  | 6             | Vanished product                                 | F L                 | E4–5, 404 blocked purchase and allowed removal or retry                 | PASS        | —                |
| ENG-022  | 6             | Input validation                                 | F T                 | E5, trimmed required values, email and phone checked                    | PASS        | —                |
| ENG-023  | 6             | Semantic HTML                                    | S P                 | K, landmarks, headings, forms and native controls                       | PASS        | —                |
| ENG-024  | 6             | Accessible input names                           | P S                 | K, inputs named on all 30 renders                                       | PASS        | ASSIGN-AUDIT-003 |
| ENG-025  | 6             | Image alternatives                               | P S                 | K, named products and empty redundant alternatives                      | PASS        | —                |
| ENG-026  | 6             | Basic keyboard navigation                        | P                   | K, keyboard purchase and mobile menu focus return                       | PASS        | —                |
| ENG-027  | 6             | Prevent request races                            | F T                 | I, delayed search, filter, page and unmount stayed current              | PASS        | —                |
| REC-001  | 4 recommended | React Hook Form                                  | S P                 | G, useForm, registration and submission                                 | IMPLEMENTED | —                |
| REC-002  | 4 recommended | Zod                                              | S F                 | G, schema rejected invalid payloads and fields                          | IMPLEMENTED | —                |
| REC-003  | 4 recommended | TanStack Query                                   | S F                 | I, useQuery, cancellation and cache behavior                            | IMPLEMENTED | —                |
| REC-004  | 4 recommended | Vitest                                           | T                   | J, executed 435 tests                                                   | IMPLEMENTED | —                |

## M. Findings Register

### ASSIGN-AUDIT-001 · Older price and stock can return after a newer response

**P2 · Functional defect · Blocks full compliance.** Sections 2, 3 and 6. FUNC-003, FUNC-005, FUNC-017, FUNC-018, BR-004, ENG-012 and ENG-019.

**Expected** — Once an authoritative response reports zero stock at $12.00, neither a cached card nor a cached detail view should offer this product at $10.00 with five units. A new cart line must not be accepted until stock is available.

**Reproduction and actual result** — Use a clean context against the production preview. Intercept GETs for ID 1, including timestamped checks, and the relevant listing requests. Keep valid fields from the live product. Return a one-product collection with total 1, skip 0 and the indicated price and stock. After the change, serve the new values for every subsequent product response. Complete each sequence within 60 seconds without reloading.

1. **Catalog after removal.** Return $10.00 and stock 5. Open /products, open ID 1, add one and go to cart. Change responses to $12.00 and stock 0. Enter checkout. Observe the new price and stockout. Go back to cart, remove the item and follow Continue Shopping. The old card shows $10.00, In stock · 5 and enabled Add. Click it. Storage again contains productId 1, price 10, stock 5, quantity 1. A fresh read restores the stockout.
2. **Detail after a newer list.** In a fresh context open ID 1 at $10.00 and stock 5 without adding it. Change responses to $12.00 and stock 0. Use the header to return to products and choose ascending price to fetch a different listing key. The new card reports $12.00 and Out of stock. Open its detail link. The old detail reports $10.00, five available and enabled Add to Cart. One unit was accepted and persisted. Rechecking at checkout disabled Review.

**Cause and files** — `src/providers/QueryProvider.tsx:9` keeps queries fresh for 60 seconds. `src/constants/query-keys.ts` separates detail and each listing state. `src/providers/AppProviders.tsx:10–29` reconciles successes into existing cart rows, without propagating newer values to other product caches. `src/hooks/useCheckout.ts:72–77` invalidates detail only. `src/components/product/ProductCard.tsx:11–12,67–87` and `src/pages/ProductDetailPage.tsx:121–137,198–235` fall back to their own response when no cart row exists. `src/utils/cart.ts:97–109` then validates against that old snapshot.

**Impact and recommendation** — Shoppers can add a known sold-out item and see an outdated price. No invalid order completed. Keep price and availability consistent across cached representations at successful reads, independent of cart membership. Ensure Add uses the same current values. Merely marking a query stale can leave an enabled action during background refresh. See O for regression checks.

### ASSIGN-AUDIT-002 · Policy amounts omit cents

**P3 · Partial requirement implementation · Blocks full compliance under the stated two-decimal rule.** Section 3, BR-011.

- **Expected** — Display $100.00 and $20.00 for the monetary threshold and cap.
- **Reproduce and observe** — Open /products at 375 and 1440 px. Read the header and promotional copy. Add an item, then read the cart summary note. Production text extraction found `$100` and `$20` on both listing widths and `$100` in the cart. Product and transaction amounts rendered correctly.
- **Cause and files** — Hard-coded strings in `src/components/common/Header.tsx:32`, `src/components/product/CatalogHero.tsx:29,31,39` and `src/pages/CartPage.tsx:194` bypass `src/utils/format-price.ts`.
- **Impact and recommendation** — Inconsistent monetary presentation without an arithmetic error. Format these five occurrences with cents, preferably using the existing USD formatter.

### ASSIGN-AUDIT-003 · Header submit name differs from its visible text

**P3 · Non-mandatory engineering improvement · Non-blocking.** Section 6, related to ENG-024.

At 768 px or wider, inspect the catalog form button or run the label-content-name-mismatch rule. `src/components/common/Header.tsx:91–97` renders “Enter” and overrides its accessible name with “Submit catalog search”. Confirmed in the production DOM and on 18 of 30 scans. Matching text would help voice-control users invoke what they see. The search input has a meaningful name, and keyboard submission succeeded. Visible-label parity is supplementary to the assignment. Use a shared visible and accessible action such as “Search”.

### ASSIGN-AUDIT-004 · Combined provider query does not narrow by category

**INFO · External API limitation · Non-blocking.** Section 5, API-007 and combined discovery.

Run `scripts/verify-live-api.mjs` and inspect its optional API-08 probe. Adding `category=smartphones` to `/products/search?q=phone&limit=0&skip=0` returned 23 instead of the 16 independently expected. Both calls returned 200. The provider’s internal cause is unknown. Direct reliance on that parameter would include unrelated products. `src/services/product.service.ts:140–167` already filters the full validated set before ordering and slicing. Retain this behavior. No mandatory code change.

## N. Historical Acceptance Exceptions

[Phase 9 §12](phase-09-final-integration-verification.md#12-known-limitations-and-acceptance-exceptions) and the [subsequent refactor report](phase-09-1-ui-refactoring.md) preserve these decisions. Their historical statuses remain intact.

| Historical record | Prior exception or choice                                                                                                          | Current impact                                                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Phase 3 · X3      | Contrast, zoom/reflow and assistive-technology evidence exceptions, associated completion items and knowledge retest waiver        | Current keyboard, DOM and responsive checks stand on their own. No certification or knowledge score required.                            |
| Phase 4 · X4      | P4-AC-08 and P4-DOD-09 partial, numerical card quantity and missing original traceability at the time                              | Status is sufficient. Positive cards now also show a count. Finding 001 concerns incorrect availability after a newer response.          |
| Phase 5 · X5      | Reduced responsive/accessibility and browser scope for P5-FR-12/15 and related acceptance items                                    | All requested widths retested. Engine diversity remains limited. Optional API-08 is a provider limitation.                               |
| Phases 7–9        | Unavailable lines retained for recovery. Phase 8 subtotal-only decision superseded by Section 3 pricing and nearest-cent rounding. | Blocked unavailable lines are acceptable. New stale adds are a distinct defect. Live pricing and the full boundary table were rechecked. |

## O. Remediation Plan

Effort estimates include focused tests and assume the existing tools and fixtures. No remediation was executed.

| Priority and scope           | Related IDs and files                                                                                                                    | Minimum change and expected outcome                                                                                                                                                                       | Regression tests and verification                                                                                                                                                                                                                                             | Dependencies and effort                                |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1 · Mandatory                | 001 · FUNC-003/005/017/018, BR-004, ENG-012/019. AppProviders.tsx, useCheckout.ts, query-keys.ts, ProductCard.tsx, ProductDetailPage.tsx | Make the latest per-ID stock and price available to all relevant cached results and add handlers, even without an existing cart line. Synchronize or safely refresh affected views. Keep checkout checks. | Add both M sequences to cart/listing/detail integration coverage. Assert zero disables both adds, no saved line, updated price, and a later restock permits only the new maximum. Check a positive reduction, another filter key and a delayed refresh. Replay in production. | Existing Query client and product fixtures. 4–8 hours. |
| 2 · Mandatory                | 002 · BR-011. Header.tsx, CatalogHero.tsx, CartPage.tsx                                                                                  | Render $100.00 and $20.00 in each variant. Preserve all calculations.                                                                                                                                     | Assert both header and hero variants and cart note. Inspect visible USD strings at 375 and 1440 px, including totals.                                                                                                                                                         | Independent, existing formatPrice. 0.5–1 hour.         |
| 3 · Verification after fixes | 001 and 002 · all eight partial IDs                                                                                                      | Confirm fresh and cached paths agree and update the evidence used for submission.                                                                                                                         | Rerun affected tests, all J gates and the live verifier. Repeat both M sequences, keyboard purchase, discounted production receipt, cart clearing and responsive checks.                                                                                                      | After both fixes. 1–2 hours.                           |
| 4 · Optional                 | 003 · ENG-024. Header.tsx                                                                                                                | Make the visible button action match its accessible name.                                                                                                                                                 | Assert its role and name, keyboard submission and axe rule at 768 px and above.                                                                                                                                                                                               | Independent. 0.25–0.5 hour.                            |

No mandatory verification is currently blocked. Another browser engine, dedicated zoom and additional assistive-technology checks would extend confidence. Finding 004 requires no provider change.

## P. Final Compliance Summary

Each row in L outside REC counts once. There are **102 mandatory, 102 applicable, 0 justified N/A**. No fractional credit. Verified compliance = PASS ÷ applicable × 100. Verification coverage = (PASS + PARTIAL + FAIL) ÷ applicable × 100. All sections have zero N/A.

| Section            | Applicable Requirements | PASS | PARTIAL | FAIL | BLOCKED | NOT RUN | Compliance % | Coverage % |
| ------------------ | ----------------------: | ---: | ------: | ---: | ------: | ------: | -----------: | ---------: |
| 1 · Objective      |                       5 |    5 |       0 |    0 |       0 |       0 |      100.00% |       100% |
| 2 · Functionality  |                      39 |   35 |       4 |    0 |       0 |       0 |       89.74% |       100% |
| 3 · Business rules |                      13 |   11 |       2 |    0 |       0 |       0 |       84.62% |       100% |
| 4 · Technology     |                       8 |    8 |       0 |    0 |       0 |       0 |      100.00% |       100% |
| 5 · Mock API       |                      10 |   10 |       0 |    0 |       0 |       0 |      100.00% |       100% |
| 6 · Engineering    |                      27 |   25 |       2 |    0 |       0 |       0 |       92.59% |       100% |
| **Total**          |                     102 |   94 |       8 |    0 |       0 |       0 |       92.16% |       100% |

The two blocking findings affect eight distinct mandatory rows. Four recommended technologies are implemented. No recommended technology, quality gate, provider capability probe or excluded item enters the denominator.

## Q. Final Recommendation

1. **All mandatory requirements satisfied?** No. Two corrections remain.
2. **Fully satisfied?** OBJ-001–005, FUNC-001–002, 004, 006–016, 019–039, BR-001–003, 005–010, 012–013, TECH-001–008, API-001–010, ENG-001–011, 013–018 and 020–027. Section L gives individual evidence.
3. **Partially satisfied?** FUNC-003 and FUNC-005 (card price and stock), FUNC-017 and FUNC-018 (detail price and stock), BR-004 and ENG-019 (stock enforcement), BR-011 (two decimals), ENG-012 (stale product data).
4. **Wholly unsatisfied?** None scored FAIL.
5. **Unverified?** None among the mandatory requirements. Section B defines the limits of the sample.
6. **What must change?** Prevent older product snapshots from authorizing new adds or displaying superseded values. Format policy amounts with cents.
7. **What additional verification is required?** After correction, repeat the targeted regressions and release checks in O. No missing prerequisite prevents work on the fixes.
8. **What is optional?** Improve the header submit label and broaden accessibility and browser coverage.
9. **Ready for submission?** Hold submission until both mandatory fixes pass re-verification. Acceptance remains with the user.
10. **Were application files modified?** No. The only new repository file is this report.

## R. Audit Integrity Declaration

Inspected the actual repository and used current source, runtime, test and API evidence. Controlled cases are identified separately from live responses. No results were fabricated or inferred from earlier acceptance. Sections 7 and 8 were excluded. No implementation, test, dependency, configuration, version, requirement or pre-existing documentation edits were made. No Git write or closure operations were performed.

- **Repository output** — `docs/assignment-compliance-audit.md` only, untracked. Final status on the same branch and HEAD was `?? docs/assignment-compliance-audit.md` with no tracked or staged differences.
- **Generated and temporary evidence** — The permitted build regenerated ignored dist/ assets. Tooling used ignored caches under node_modules/. Disposable browser scripts, sample JSON, screenshots and inspection sheets were stored outside the repository in `%TEMP%\assignment-19264b8-1229`. Evidence needed to repeat the conclusions is recorded here. No fixtures or screenshots were added to the project.
