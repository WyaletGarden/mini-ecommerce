# Phase 9 — Final integration and verification

## 1. Executive summary

**OFFICIALLY ACCEPTED FOR FINAL GIT CLOSURE** · 2026-12-27 (Asia/Bangkok). The user accepted Phase 9 and the Mini E-Commerce project. Step 9.15 has recorded the decision and closed the acceptance documentation. Git and release operations remain pending.

The most important discrepancy was pricing. The newly supplied [original assignment](project-requirements.md) requires shipping and a capped discount. The user explicitly directed Phase 9 to implement §3 with nearest-cent rounding. This supersedes the subtotal-only rule for this version while preserving the historical Phase 8 decision. The live preview purchase showed $249.99 − $20.00 + $0.00 = **$229.99** at review and on the receipt.

| Technical evidence                                    | Result                                                                                                           |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Full suite, pre → final                               | 417 → 429 passed in 23 files, zero failed or skipped on either full run                                          |
| Existing gates and required API checks                | 8/8 and 13/13 PASS. API-08 independently unsupported                                                             |
| Mandatory assignment inventory and integration groups | 23/23 and 48/48 PASS                                                                                             |
| Production interaction                                | Chrome at all five widths, Edge at two, Chrome at 200% zoom, live and intercepted flows separated below          |
| Phase 9 acceptance criteria and DoD                   | 50/50 and 18/18 technical PASS                                                                                   |
| Project criteria and closure                          | 15/15 PASS including FPA-15. Project DoD has 3 PASS and 7 PENDING                                                |
| Remaining risk                                        | No open mandatory blocker. Historical exceptions stand. Other engines and actual screen-reader speech unverified |

### Execution record

Each row names the objective and scope, dependencies, expected outcome, work performed, evidence and remaining issues. Section references point within this report.

| Step | Objective and dependency                                    | Expected outcome                                       | Method, actual result and evidence                                                                     | Status and outstanding work                  |
| ---- | ----------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | -------------------------------------------- |
| 9.1  | Establish baseline from local Git, dependencies and Phase 8 | Clean starting point and 417 tests                     | Inspected tree, history and versions, ran suite and gates, verified user branch before edits (§2, §6)  | PASS                                         |
| 9.2  | Determine scope from original and prior reports             | Reliable inventory and exceptions                      | Read eight assignment sections and Phase 1–8 records. User resolved pricing precedence (§10, §12)      | PASS                                         |
| 9.3  | Plan against business risks from 9.2                        | All 48 groups with pass conditions                     | Mapped inputs, evidence types and release impact (§3)                                                  | PASS                                         |
| 9.4  | Exercise discovery through receipt on 9.3 scenarios         | Correct state and recovery                             | Vitest, controlled browser responses and live flow. Initial defects retested (§3–5, §8)                | PASS                                         |
| 9.5  | Audit source, dependencies, bundle and coverage             | Review all 20 areas                                    | Traced state boundaries and checked output, requests and findings (§4)                                 | PASS, residual observations below            |
| 9.6  | Correct verified defects with user-approved pricing         | Reproductions become green                             | Targeted changes and regression runs (§5–6)                                                            | PASS                                         |
| 9.7  | Regress after fixes                                         | Retain suite and cover gaps                            | 429 passed including 12 additions (§6)                                                                 | PASS                                         |
| 9.8  | Exercise production routes in available browsers            | Working navigation and purchasing                      | Isolated Chrome and Edge sessions, direct URLs and errors (§8)                                         | PASS for available browsers, §9 follow-up    |
| 9.9  | Measure five widths on built UI                             | Usable controls and zero horizontal overflow           | Corrected narrow filter grid and reran layout checks (§9)                                              | PASS                                         |
| 9.10 | Assess keyboard, semantics and historical evidence          | Verify assignment basics and separate speech           | Browser input, accessibility trees, contrast and zoom (§9, §12)                                        | PASS for assessment, screen reader NOT RUN   |
| 9.11 | Run established gates, live script and preview              | 8 gates, 13 required live checks, successful preview   | Commands and results in §6–8                                                                           | PASS                                         |
| 9.12 | Close technical traceability using 9.2–11                   | Evidence for every mandatory rule                      | Joined inventory and verification matrix (§10)                                                         | PASS                                         |
| 9.13 | Consolidate final records from current evidence             | Accurate setup, limits and one report                  | Updated README, checked source text and links (§13)                                                    | PASS                                         |
| 9.14 | Assess pending changes and release risks                    | Explicit disposition and safe handoff                  | Diff, file and gate review, closure plan (§11–15)                                                      | PASS                                         |
| 9.15 | Record the user's decision and prepare Git closure          | Accepted documentation and verified release operations | Acceptance recorded in README and §11, §14–15. Final review and checks completed on the feature branch | PARTIAL, FP-DOD-04–10 pending user execution |

## 2. Baseline and scope verification

- Repository `D:\FE2\mini-ecommerce`. Initial `git status --short --branch` showed clean `develop` at `feae460` (v0.8.0) with `main` at `c18120d`. The feature branch was initially absent. After the user created it, status was clean on `feat/phase-9-final-integration-verification` at the same SHA. The user then supplied the untracked original. No agent branch operation.
- Read-only checks included `git rev-parse --show-toplevel`, `git branch -avv`, `git log --oneline --decorate -20`, `git for-each-ref refs/tags` and historical documentation paths via `git log --all --name-only`. Tags run from v0.3.0 to v0.8.0. Package 0.0.0 is private. No Phase 8 branch appeared. No repository AGENTS.md match (ripgrep exit 1). No standalone project audit recovered. The user identified the assignment directly.
- Windows PowerShell, Node v26.13.1, pnpm 12.23.0, lockfile v9. `node -v`, `pnpm.cmd -v` and `pnpm.cmd list --depth 0` succeeded, 36 direct packages. PowerShell initially rejected the `pnpm.ps1` wrapper before launch. Used `pnpm.cmd` with no policy change. Ignored .env matched .env.example by hash. Only public `VITE_API_BASE_URL=https://dummyjson.com` is required.
- Historical user baseline included 417 tests, eight gates, 13 live checks, 30 browser checks, 41 AC and 15 DoD. The current pre-edit suite, eight gates after network retry and live counts agreed. The historical browser and acceptance counts remain attributed to Phase 8. This phase has its own matrix. The original README described unfinished checkout and an obsolete eleven-phase roadmap. Phase 7's pending wording is a historical snapshot. The user confirms acceptance through Phase 8.
- Reviewed [P1](phase-01-initialization.md), [P2](phase-02-data-layer.md), [P3](phase-03-layout-ui.md), [P3.5](phase-03-5-design-alignment.md), [P4](phase-04-product-listing.md), [P5](phase-05-search-filter-sort-pagination.md), [P6](phase-06-product-detail.md), [P7](phase-07-shopping-cart.md) and [P8](phase-08-checkout-order-confirmation.md). P1 has limited standalone metrics. The original assignment now takes precedence. No historic report was rewritten.
- Scope covers the existing frontend, validation, simulated purchase, accessible operation, verification and documentation. No backend, database, payments, authentication, authorization, tracking, admin, order history, order-detail feature, redesign, dependency change or release work.

## 3. Final integration testing

**48 PASS, 0 FAIL, 0 PARTIAL, 0 BLOCKED, 0 NOT RUN, 0 NOT APPLICABLE.** These are scenario groups. Some use multiple observations and the same run may support several groups. Each is required. The Block column gives current blocking status after retest. The source IDs are defined in §10.

- **L, D, C, X, R, Q, U** refer to Vitest integration files under `tests/integration/` named `product-listing`, `ProductDetailPage`, `cart`, `checkout`, `routing`, `product-query` and `phase-3-ui` respectively, each with suffix `.test.tsx`. These use jsdom with controlled inputs, mocks and deferred promises.
- **S, K, O, V, P** refer to unit files under `tests/unit/` named `services/product.service`, `cart`, `order`, `schemas/checkout.schema`, `utils/product-listing-state` with suffix `.test.ts`. Other schema, API, key and retry tests are included in the full run.
- **B** is the production browser journey with controlled responses, **N** the Chrome negative and recovery run, **H** the live Chrome journey (§8). API IDs denote the independent Node run (§7). B uses 16 synthetic phones including 14 in smartphones, 12 per page. Phone 1 costs $2.35 with stock 4. The cart starts empty unless specified. X uses synthetic Notebook, price $2.35, stock 5 unless overridden.

| Case   | Req      | Precondition, data and action                                 | Expected                                  | Actual after retest                                                             | Method and evidence | Status | Block |
| ------ | -------- | ------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------- | ------------------- | ------ | ----- |
| FIT-01 | F1       | Open / with empty cart                                        | Redirect and render first page            | 12 cards with images, names, prices, ratings and availability                   | B L API-01          | PASS   | No    |
| FIT-02 | F1 E2    | Reject listing then delay retry                               | Loading and recoverable error             | Bad payload showed error, retry showed skeleton then 16 results                 | N L                 | PASS   | No    |
| FIT-03 | F1       | Valid empty collection                                        | Dedicated empty state                     | No products found, including on failed refresh of cached empty list             | L S                 | PASS   | No    |
| FIT-04 | F2       | Type phone in search                                          | Debounce and query                        | 400 ms commit, matching URL and results                                         | L B API-03          | PASS   | No    |
| FIT-05 | F2       | Unmatched query                                               | No matches with recovery                  | Reset restored 16 products                                                      | N L                 | PASS   | No    |
| FIT-06 | F2 E3    | Pad + & /? with spaces                                        | Trim and encode                           | Decoded URL preserved symbols, GET escaped them                                 | N P                 | PASS   | No    |
| FIT-07 | F2       | Choose smartphones, delay options                             | Filter and retain selection               | 14 matches, fallback replaced after successful retry                            | B L API-05          | PASS   | No    |
| FIT-08 | F2       | Ascending and descending price                                | Order correctly and reset page            | Phone 1 first ascending, Phone 14 first filtered descending, deterministic ties | N B S               | PASS   | No    |
| FIT-09 | F2       | First, last and excessive page                                | Disable at boundaries and correct page    | Previous and Next disabled at limits, partial page and replacement tested       | B L                 | PASS   | No    |
| FIT-10 | F2 A1    | phone + smartphones + descending + page 2                     | Filter before paging                      | 14 matches split 12/2, live total 16 and page 2 opened                          | B H S               | PASS   | No    |
| FIT-11 | E3       | Open applied URL, then detail                                 | Restore fields and return URL             | Direct load and backlink retained filters, sort and page                        | B L D               | PASS   | No    |
| FIT-12 | E3       | Reload, Back after submit or clear, invalid page and category | Input, URL and results agree              | Restored phone and Phone 1, retained ref=ok on normalization                    | N B L P             | PASS   | No    |
| FIT-13 | F3       | Click Phone 1 on page 2                                       | Correct detail route                      | Opened /products/1 with matching backlink                                       | B R                 | PASS   | No    |
| FIT-14 | F3       | Direct /products/1                                            | Load by valid ID                          | Correct title and controls after GET                                            | N R API-02          | PASS   | No    |
| FIT-15 | F3       | Zero, fractional, negative or unsafe ID                       | Explain invalid link without query        | No request for zero, parser and disabled-hook cases passed                      | N D Q               | PASS   | No    |
| FIT-16 | F3       | Missing product                                               | Separate not-found state                  | Fixture 9999 rendered missing, live negative returned 404                       | N D NEGATIVE-404    | PASS   | No    |
| FIT-17 | F3 E2    | Offline detail, delayed success                               | Failure, pending and retry                | Recovered after Try again                                                       | N D                 | PASS   | No    |
| FIT-18 | F3       | Select second image, fail third                               | Pressed state and fallback                | Second selected, broken third replaced                                          | B N D               | PASS   | No    |
| FIT-19 | B1       | Four in stock                                                 | Bound quantity to 1–4                     | Minus initially disabled, plus at 4 and Add at full cart disabled               | B N D               | PASS   | No    |
| FIT-20 | B1       | Product 15 with stock 0                                       | Disable adding                            | Out of stock, Add disabled and zero quantity                                    | N D                 | PASS   | No    |
| FIT-21 | F4       | Add Phone 1                                                   | Feedback and cart line                    | One unit added with message and badge                                           | B C                 | PASS   | No    |
| FIT-22 | B1       | Repeat same product                                           | Merge without duplicate                   | One line with two units                                                         | B C K               | PASS   | No    |
| FIT-23 | B1 E4    | Add at remaining limit or beyond                              | Reject excess and reconcile valid results | Overflow rejected in full, selector capped, failed refresh ignored              | C K N               | PASS   | No    |
| FIT-24 | F4       | Change two units to zero                                      | Badge follows units                       | Both menus matched, cleared after order                                         | B C X               | PASS   | No    |
| FIT-25 | F4       | Cart 2 → 3 → 2                                                | Recalculate and enforce bounds            | Subtotals $7.05 then $4.70, lower and upper bounds held                         | B K                 | PASS   | No    |
| FIT-26 | F4       | Remove final line                                             | Explicit removal                          | No items remained                                                               | N C                 | PASS   | No    |
| FIT-27 | F4 B4    | Two units plus code, mixed prices                             | Sum cents and count                       | $4.70 → $9.23 payable, five mixed units $7.73 → $12.73                          | B K X               | PASS   | No    |
| FIT-28 | F4       | Empty cart                                                    | Path to products                          | Shopping link available, no checkout action                                     | C N R               | PASS   | No    |
| FIT-29 | F4       | Reload /cart with two units                                   | Restore version 1                         | One line at quantity 2 and $4.70 subtotal                                       | B C                 | PASS   | No    |
| FIT-30 | E4       | Corrupt JSON, duplicates and read/write throws                | Protect data or warn and use memory       | Brace preserved until replacement, valid rows merged, failures warned           | N K C X             | PASS   | No    |
| FIT-31 | E4       | Later positive reduction and zero                             | Clamp or retain unavailable line          | Quantity reduced to one then held with blocked ordering                         | N C K               | PASS   | No    |
| FIT-32 | B2 B3 B4 | New price reaches $100, apply or remove code                  | Reprice and cap discount                  | $100 with code → $90, $249.99 → $229.99, removal reversed discount              | X O H               | PASS   | No    |
| FIT-33 | B5       | Valid cart and direct empty checkout                          | Check entry or block                      | Fresh GET on entry, no form or GET for empty cart                               | B N X               | PASS   | No    |
| FIT-34 | F5       | Valid synthetic fields                                        | Review available                          | Trimmed values and summary shown                                                | B X V               | PASS   | No    |
| FIT-35 | B5       | Enter on blank form                                           | Reject four and focus first               | Four invalid fields with errors, name focused                                   | B X                 | PASS   | No    |
| FIT-36 | F5       | Bad and valid email                                           | Reject malformed address                  | Bad flagged, corrected value accepted                                           | V X                 | PASS   | No    |
| FIT-37 | F5       | Short phone, blank address, Unicode and separators            | Enforce digit range and address           | Invalid values rejected, valid normalized values accepted                       | V X                 | PASS   | No    |
| FIT-38 | F5 B4    | Review two units and code                                     | Match shipping, count and prices          | Two × $2.35, discount $0.47, shipping $5, total $9.23                           | B X                 | PASS   | No    |
| FIT-39 | F5       | Edit reviewed address                                         | Keep others and update                    | 10 Testville changed to 20 Testville                                            | B X                 | PASS   | No    |
| FIT-40 | B1 B4    | Change stock or price at confirmation                         | Require new review or block               | $100 → $55 payable after clamp, stockout blocked, retry retained fields         | N X                 | PASS   | No    |
| FIT-41 | F6       | Rapid activation and delayed GET                              | Single creation                           | One final GET for one item, one UUID, trailing click ignored                    | B X                 | PASS   | No    |
| FIT-42 | F6       | Confirm verified order                                        | Validated receipt and ID                  | URL ID matched snapshot, simulation and total shown                             | B H O X             | PASS   | No    |
| FIT-43 | F6       | Success versus failure                                        | Clear only on success                     | Saved items and badge empty on success, lines retained on creation failure      | B H X               | PASS   | No    |
| FIT-44 | F6 A2    | Reload receipt, history and stateless URL                     | Prevent replay and false confirmation     | Retained state worked, direct visit recovered, later cart untouched             | B X R               | PASS   | No    |
| FIT-45 | E2       | Malformed list, wrong detail ID or invalid price              | Reject before use                         | Retryable error, no wrong item or invalid order                                 | N S X               | PASS   | No    |
| FIT-46 | F7       | Offline detail and checkout                                   | Safe retry                                | Connection error shown, address retained on recovery                            | N X                 | PASS   | No    |
| FIT-47 | F7       | Open /bogus                                                   | 404 with return link                      | Back to products restored listing                                               | N R                 | PASS   | No    |
| FIT-48 | O1       | Production preview from discovery to receipt                  | Complete purchase                         | Controlled journeys and live purchase passed including cap                      | B H                 | PASS   | No    |

## 4. Independent technical audit

### Coverage

| Areas                                                   | Inspection and conclusion                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Architecture, 2 separation, 3 TypeScript              | Routes compose pages and providers. Typed query keys, inferred schemas, unknown HTTP data and reducer unions constrain boundaries. App config uses noEmit and unused checks. Confirmed strict and noUncheckedIndexedAccess in the effective configuration after TA-013.                                                                                                                                                                                                                 |
| 4 Components, 5 hooks, 6 client state                   | Audited MainLayout, Header, cards, pages, CartProvider and useCheckout. Reducer keeps item identity on no-op reconciliation. Header counts units, notification timers clean up. A stale input draft escaped history changes before TA-002.                                                                                                                                                                                                                                              |
| 7 Server state                                          | Product/listing keys include normalized state, IDs and filter combinations. Normal stale time 60 s, GC 300 s, no focus refetch. One retry for network, timeout or 5xx. Signals propagate, obsolete listing and abandoned checkout requests cancel. Checkout keys are isolated with zero stale/GC time, no retries, timestamped GET per unique ID at entry and confirmation. Successful siblings reconcile together. Detail entries become stale without an immediate refetch.           |
| 8 Axios, 9 Zod                                          | Base URL from env, 10 s timeout, JSON Accept, cancellation preserved. HTTP, network, validation and timeout differentiated. Candidate completeness, unique IDs and product identity checked. Receipts require UUID, UTC time, status, currency, unique lines, count, safe integer cents and consistent arithmetic.                                                                                                                                                                      |
| 10 Form, 11 routing, 12 errors                          | RHF and Zod trim four required values. Shipping stays outside router state. Review checks current array identity, disabled controls and synchronous lock. Canonical URL uses replacement for invalid parameters and debounce. Explicit navigation cancels stale timers. 404, empty, cached refresh errors and retry checked.                                                                                                                                                            |
| 13 Persistence                                          | Synchronous versioned restore validates rows, caps duplicate merges and protects malformed envelopes until explicit replacement. Unchanged arrays skip writes. Read/write failures warn and operate in memory. Successful product requests update snapshots. No automatic cart reload polling or cross-tab sync.                                                                                                                                                                        |
| 14 Security and privacy                                 | Inspected JSX, routes, storage, requests, env and logs. No raw HTML rendering, eval, application console logging, credential or checkout payload found. HTTP(S) image URLs remain externally sourced. User-visible API text renders as text. Only an internal listing path is accepted as a return target. Synthetic shipping markers absent from requests, history and application storage in B. Client-side receipt checks do not confer authenticity.                                |
| 15 Maintainability, 16 dependencies, 17 unused material | Shared cent calculations and price rows, no extra state library or lockfile change. Audit returned no known vulnerabilities. No imports found for installed Zustand or Sonner. Context/reducer and a live status region do the work. No application references found for hero.png, icons.svg or favicon.svg. Reference art remains under docs. No speculative removals.                                                                                                                 |
| 18 Performance, 19 design, 20 tests                     | Production measurements in §6. Lazy checkout, lazy card images, contained gallery and skeletons. Observed repeated full candidate GETs on combined state changes. No render profiler or Lighthouse score. Blue actions, slate text, white surfaces, responsive grid and system font fallback compared with the design guide. Existing mock coverage missed cross-entry draft restoration, mismatched IDs outside checkout and §3 pricing. Real browser measurements complemented jsdom. |

### Findings register

IDs below have prefix **P9-TA-**. Block means impact before remediation → outstanding now. The critical/high priorities concern required behavior. Severity alone does not decide release status.

| ID  | Severity and class        | Location and reproduction                                                                                          | Cause and impact                                                                                | Remedy or disposition                                                  | Block    | Resolution and regression                                     |
| --- | ------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------- | ------------------------------------------------------------- |
| 001 | P1 Defect                 | CartPage, OrderSummary, order schema. $2.35 item showed $2.35 total without a code input                           | Phase 8 intentionally equated subtotal and total. Original §3 requires $7.35 without code       | User approved shared shipping, discount and receipt validation         | Yes → No | Resolved, O X B H                                             |
| 002 | P2 Defect                 | ProductListPage. Enter Phone 1 from phone, then Back. Clear and Back also failed                                   | Old entry retained the replacement draft, so input contradicted URL and results                 | Reset draft when location key changes                                  | Yes → No | Resolved, L N                                                 |
| 003 | P2 Defect                 | /products/1 received valid product 2. One request, still loading after 1.7 s with no alert                         | Detail service accepted a different ID. Only checkout checked identity. Page stayed on skeleton | Validate ID in shared detail service                                   | Yes → No | Resolved, S X N, Retry returned Phone 1                       |
| 004 | P2 Defect                 | ProductCard, ProductDetailPage and Header. Accessibility tree reported generic named rating and gallery containers | Names on generic elements and redundant badge label risk inconsistent reading                   | Name rating image and gallery group, let link announce unit count      | Yes → No | Resolved, U D C and AX trees in §9                            |
| 005 | P2 Defect                 | ProductListPage, 320 px with q=phone and Clear. Main scroll width 306 vs available 305                             | Intrinsic search width made a 273 px track inside 239 px content. Controls crossed the panel    | Constrain base filter and nested grids to one flexible column          | Yes → No | Resolved, §9 all widths and zoom                              |
| 006 | P3 Defect                 | PriceBreakdown with free item and JUNIOR10 showed -$0.00                                                           | Negated zero reached currency formatter                                                         | Normalize zero on discount display                                     | No → No  | Resolved, checkout free-merchandise test including $5 receipt |
| 007 | P3 Defect                 | README marked checkout pending and mixed old plans with implementation                                             | Old roadmap obscured actual release and pricing                                                 | Replace stale instructions and verify links                            | Yes → No | Resolved, §13                                                 |
| 008 | P3 Limitation             | Browser requested /favicon.ico, 404 in both browsers                                                               | No icon link or matching ICO. Tab decoration only                                               | Retain prior observation, leave branding choice outside mandatory work | No       | Open, B N H. No runtime exceptions                            |
| 009 | INFO Limitation           | getProductsForListing fetched full candidates again for page and sort changes                                      | Exact-state keys, extra traffic for combined filters                                            | Retain P5A3-F-05 deferral pending measurements                         | No       | Deferred, B N and S                                           |
| 010 | INFO Verification Gap     | Browser inventory, §9                                                                                              | No available Firefox/WebKit runs or speech verification                                         | Optional repeat instructions below                                     | No       | Open, no credit for missing runs                              |
| 011 | INFO Acceptance Exception | Prior P3, P4 and P5 records                                                                                        | Historical evidence and scope decisions                                                         | Carry forward without changing status                                  | No       | Preserved, §12                                                |
| 012 | INFO Assumption           | CartPage, CartProvider and checkout schema                                                                         | Original omits coupon persistence and phone syntax                                              | Retain v1 items only, exact trimmed code, 7–15 digits                  | No       | Documented, C X V                                             |
| 013 | P2 Defect                 | tsconfig.app.json and cross-page fixture                                                                           | Misplaced flags hid unchecked array indexing in tests                                           | Apply intended compiler checks and guard fixtures                      | No → No  | Resolved, §5 and gates                                        |

## 5. Targeted remediation

1. **P9-TA-001 and 006**. Added `utils/pricing.ts` and `components/checkout/PriceBreakdown.tsx`. CartPage, CartProvider and the reducer handle apply/remove and reset at empty. CheckoutSteps, useCheckout, OrderSummary, order utilities and schema share the same coupon and calculations. Invalid codes leave amounts unchanged. A changed product requires renewed review. Receipt validation recomputes fees and discount, including a zero discount on free goods. Legacy subtotal-only receipt state lacks the new fields and triggers safe recovery.
2. **P9-TA-002 and 003**. Corrected draft ownership without remounting the search control. Moved ID checking from the checkout-only query into product.service so both paths reject mismatches with a validation error. Verified retry and preserved checkout failure coverage.
3. **P9-TA-004 and 005**. Corrected semantics using the [WAI-ARIA generic role definition](https://www.w3.org/TR/wai-aria-1.2/#generic). Retained visual badges and accessible link count. Corrected the filter layout without suppressing overflow. Real layout measurements and controlled screenshots served as regression evidence for CSS.
4. **P9-TA-007**. Replaced superseded README statements. No exception closed. No other mandatory defects remain.
5. **P9-TA-013**. Moved both existing flags under compilerOptions. Guarded fixture rows without weakening duplicate/order assertions. `pnpm.cmd exec tsc --showConfig -p tsconfig.app.json` exit 0 omitted both before, then showed both true. `pnpm.cmd exec tsc -p tsconfig.app.json --strict --noUncheckedIndexedAccess --noEmit --pretty false` exited 1 with five TS2532 diagnostics at lines 75–76 and 85 in cross-page-api-checks.test.ts, then 0. `pnpm.cmd run test tests/unit/scripts/cross-page-api-checks.test.ts` passed 6/6, exit 0.

## 6. Automated tests and quality gates

The gate definitions come from P5 §5.2 and P8 Verification. All final commands ran in the repository on the feature branch. The baseline used the same gates with an isolated temporary output directory for the build.

| Gate | Exact final command         | Exit | Result                                  |
| ---- | --------------------------- | ---- | --------------------------------------- |
| 1    | `pnpm.cmd run typecheck`    | 0    | PASS                                    |
| 2    | `pnpm.cmd run lint`         | 0    | PASS                                    |
| 3    | `pnpm.cmd run format:check` | 0    | PASS                                    |
| 4    | `pnpm.cmd run test`         | 0    | PASS, 429/429 across 23 files           |
| 5    | `pnpm.cmd run build`        | 0    | PASS, tsc -b and Vite                   |
| 6    | `pnpm.cmd audit`            | 0    | PASS, no known vulnerabilities returned |
| 7    | `git diff --check`          | 0    | PASS                                    |
| 8    | `git diff --cached --check` | 0    | PASS, empty index diff                  |

### Execution history

- Baseline `pnpm.cmd run test` exit 0 at 21:53 local, **417 passed, 0 failed, 0 skipped**. Initial `pnpm.cmd audit` exit 1, registry socket error 10013. Network-enabled audit reruns exited 0. `pnpm.cmd run build --outDir "$env:TEMP\novastore-p9-55af\dist"` exit 0. Vite correctly warned that the external folder would not be emptied.
- `pnpm.cmd run test tests/integration/product-listing.test.tsx tests/unit/services/product.service.test.ts tests/integration/checkout.test.tsx` initially exited 1 with 102 passed and 3 failed (two history assertions and ID mismatch). Rerun exit 0, 105 passed.
- `pnpm.cmd run test tests/unit/order.test.ts tests/integration/checkout.test.tsx tests/integration/cart.test.tsx tests/integration/ProductDetailPage.test.tsx tests/integration/phase-3-ui.test.tsx` initially exited 1 with 96 passed and 19 failed on pricing and roles. Rerun exit 0, 115 passed. Both targeted selections had zero skips. Intermediate full run 428 passed, exit 0.
- `pnpm.cmd run test tests/integration/checkout.test.tsx -t "free merchandise"` exit 1, 1 failed, 31 filtered out by name. Then `pnpm.cmd run test tests/integration/checkout.test.tsx` exit 0, 32 passed. No skip flags added.
- **Final** `pnpm.cmd run test` exit 0, **429 passed, 0 failed, 0 skipped**. Added 12 cases in existing files. One history case, one mismatched ID, seven price boundaries/rounding cases, one tamper check and two checkout journeys. Removed none. Updated eight test files. Nine existing parameter-expanded checkout cases now check exact named subtotal, shipping and total instead of counting two identical prices, per the user's §3 correction. Strengthened existing submit/Back, rating and gallery assertions, updated cart fixture and duplicate-order totals. No code coverage percentage measured.
- Vite 8.4.3 transformed 2,500 modules. Final sizes in kB (gzip) were index.html 0.60 (0.36), CSS 48.37 (9.11), initial JS 493.54 (154.07), lazy CheckoutSteps 47.65 (17.15). Baseline initial JS 490.60 (153.27). No final build warning or imposed size threshold. Vitest printed a jsdom setup-time optimization hint. Isolation remained unchanged.

## 7. Live API verification

Executed `node --experimental-strip-types ./scripts/verify-live-api.mjs` against https://dummyjson.com. The sandbox run at 2026-12-27T14:54:49.666Z exited 1 with 11 unconditional NO_RESPONSE failures, JSON/schema/assertions unchecked. Neither conditional probe reached a valid first page. The optional probe was also blocked. With network access, 14:55:01.630Z and **15:30:04.057Z UTC** on December 27 each returned exit 0, **13 required PASS, 0 required failures, 0 malformed or assertion failures**. No verifier edits. The final run gave the following results.

| ID                | Request or comparison                       | HTTP     | JSON and Zod   | Assertion and result                                                  |
| ----------------- | ------------------------------------------- | -------- | -------------- | --------------------------------------------------------------------- |
| API-01            | List 12, skip 0                             | 200      | PASS           | Initial page PASS                                                     |
| API-02            | Product 1                                   | 200      | PASS           | Detail ID PASS                                                        |
| API-03            | Search phone                                | 200      | PASS           | Results PASS                                                          |
| API-04            | Categories                                  | 200      | PASS           | Category data PASS                                                    |
| API-05            | Category smartphones                        | 200      | PASS           | Membership PASS                                                       |
| API-06            | Price asc, limit 12                         | 200      | PASS           | Ordering PASS                                                         |
| API-07            | Products limit 0                            | 200      | PASS           | Complete set PASS                                                     |
| API-09            | Smartphones desc, skip 12                   | 200      | PASS           | Page and sort PASS                                                    |
| API-09-CROSS-PAGE | Smartphones pages 1–2                       | 200 both | PASS           | 16 total, 12 + 4, metadata, distinct IDs and descending boundary PASS |
| API-10            | Search phone desc, skip 12                  | 200      | PASS           | Page and sort PASS                                                    |
| API-10-CROSS-PAGE | Search pages 1–2                            | 200 both | PASS           | 23 total, 12 + 11, same consistency checks PASS                       |
| API-11            | Search phone, limit 0                       | 200      | PASS           | Complete candidates PASS                                              |
| NEGATIVE-404      | Product 999999999                           | 404      | NOT APPLICABLE | Expected status PASS                                                  |
| API-08, optional  | Search with category vs filtered candidates | 200 both | Parsed         | UNSUPPORTED, 23 vs 16. Excluded from required denominator             |

The two cross-page checks become required when valid page-one totals exceed 12. HTTP and parsing for comparison probes follow the successful branches in the verifier. The live browser journey independently exercised the application's hybrid logic.

## 8. Browser verification

Used a loopback Vite preview with new, isolated headless profiles on Windows and a temporary Node runner using the Chromium DevTools Protocol. Mouse, keyboard, selection events, history navigation, DOM and accessibility-tree assertions ran against built routes. Only test profiles received synthetic data or malformed storage. No screenshot or automation fixture is needed to run the app.

- Baseline command `pnpm.cmd run preview --outDir "$env:TEMP\novastore-p9-55af\dist" --host 127.0.0.1 --port 48179 --strictPort`. Final command `pnpm.cmd run preview --host 127.0.0.1 --port 48179 --strictPort`. Both served the app and exited 0 on deliberate shutdown. The documentation-inclusive build changed emitted hashes and CSS from 48.32 to 48.37 kB. The browser checks were repeated against that output.
- The temporary invocation was `node "$env:TEMP\novastore-p9-55af\qa.mjs" <browser> <mode>`. Final invocations below all exited 0. The runner intercepted DummyJSON and image URLs only for controlled modes. Live mode used the actual public provider. Manual replay is documented below.

| Run                 | Environment and routes                                                                                | Observations                                                                                                                                                                                                                           | Result  |
| ------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| B · chrome flow     | Chrome 159.0.8154.113, / → /products → /products/1 → /cart → /checkout → /order-confirmation/:orderId | Five full purchases, filters and page 2, gallery, merged additions, mobile or desktop header, reload, invalid then valid code, review/edit, rapid triple click, receipt and badge, Back/Forward, continue shopping and direct recovery | PASS    |
| B · edge flow       | Microsoft Edge 159.0.4402.78, same routes                                                             | 375 and 1440 px, same purchase and history checks, both passed                                                                                                                                                                         | PASS    |
| B · chrome zoom     | Chrome, same routes, native profile zoom                                                              | 200%, 1280 outer width, devicePixelRatio 2, 632 CSS px inner width, complete flow                                                                                                                                                      | PASS    |
| N · chrome negative | Chrome, /bogus, discovery, /products/0, /1, /15 and /9999 under products, /cart and /checkout         | Invalid query cleanup, symbols, retry, image and stock failures, protected cart, removal, simulated offline, re-review, recovery and receipt                                                                                           | PASS    |
| H · chrome live     | Chrome 1440 px, /products through /products/134, cart, checkout and receipt                           | 16 phone + smartphones matches, price descending, page 2 Vivo S1, $249.99 merchandise, −$20.00, $0.00 shipping, $229.99 in review and confirmation                                                                                     | PASS    |
| Firefox             | No executable in PATH, Windows app paths or checked program locations                                 | No session available                                                                                                                                                                                                                   | NOT RUN |
| Safari / WebKit     | No Safari or installed WebKit runner found                                                            | No independent engine session available                                                                                                                                                                                                | NOT RUN |

Both installed browsers use Chromium. The five final runner modes are separate from the user-reported Phase 8 30/30. No JavaScript exception, application console error or unexpected request with a body was observed. The browser resource log showed a historical local favicon 404. N additionally induced product and image 404s and ERR_INTERNET_DISCONNECTED. No shipping submission, payment or order API call was observed.

**Earlier attempts.** During runner setup, an Enter simulation navigated to blank, a DOM value failed serialization, a click after a screenshot timed out, the price selector included Shipping address and a case-sensitive check missed uppercase PAGE NOT FOUND. These runs exited 1. Corrected key events, boolean checks, timing and selectors before recording final evidence. Source defects separately reproduced in §4 were retested after fixes. The initial 320 px layout failed even though the test click also timed out.

## 9. Responsive and accessibility verification

### Responsive matrix

Each cell shows current Chrome status for the controlled flow. Measured document scroll width against client width, visible controls and text bounds, missing image alt attributes, form names, ARIA references and header/main/heading/footer counts. Used actual resize emulation at 900 px height, scrolling, active filters, two result cards on page two, form input and receipt navigation. Repeated at 375 and 1440 in Edge. Inspected Chrome screenshots of all six 320 px stages and desktop cart and review. Other cells rely on browser measurement and interaction.

| Surface and evidence               | 320         | 375         | 768          | 1024         | 1440         |
| ---------------------------------- | ----------- | ----------- | ------------ | ------------ | ------------ |
| Header and navigation, B           | PASS mobile | PASS mobile | PASS desktop | PASS desktop | PASS desktop |
| Product list and filters, B        | PASS        | PASS        | PASS         | PASS         | PASS         |
| Grid tracks, B                     | PASS 1      | PASS 1      | PASS 2       | PASS 3       | PASS 4       |
| Product detail, B                  | PASS        | PASS        | PASS         | PASS         | PASS         |
| Cart and quantity/code controls, B | PASS        | PASS        | PASS         | PASS         | PASS         |
| Checkout shipping fields, B        | PASS        | PASS        | PASS         | PASS         | PASS         |
| Review and edit, B                 | PASS        | PASS        | PASS         | PASS         | PASS         |
| Confirmation and return, B         | PASS        | PASS        | PASS         | PASS         | PASS         |
| Footer links and bounds, B         | PASS        | PASS        | PASS         | PASS         | PASS         |

Zero final horizontal overflow across 30 Chrome screen-width combinations (six screens × five widths). Listing image widths were 239, 294, 309, 268 and 255 px. Heading sizes were 30–36 px. No clipped control in the measured final states. At 320 px the updated filter panel contained the Clear button. Stacked mobile and side-by-side desktop summaries retained the shared blue actions and slate text. Transient status feedback can briefly overlay content and is pointer-transparent.

### Accessibility matrix

| Check                                               | Method and evidence                                                                                                                                           | Result            |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Keyboard and order                                  | B, first tested width per session. Tab → skip, Enter → main, Tab → search. Shipping heading → name, address → review, receipt → Continue Shopping by keyboard | PASS              |
| Focus                                               | B and X. 3 px solid rgb(29,78,216) outline, invalid first field, step and receipt headings focused                                                            | PASS              |
| Semantics, headings and names                       | Static and B. One header/main/h1/footer per measured page. h2 sections, h3 shipping details. No unnamed sampled interactive controls in AX tree               | PASS              |
| Images and ARIA                                     | U D B. Product alt, decorative empty alt, named fallback, pressed thumbnail, named rating image and group, linked IDs resolved in measured screens            | PASS              |
| Labels, invalid state and error announcement markup | Blank Enter in B. Four named invalid textboxes and matching descriptions in Chrome and Edge, inline errors plus role=alert. X verifies correction             | PASS for exposure |
| Contrast                                            | Browser-computed foregrounds and nearest opaque backgrounds sampled in sRGB. Label 14.62:1, alert 6.42:1, Review 5.25:1, h1 19.27:1, payable total 6.83:1     | PASS for samples  |
| 200% zoom and narrow reflow                         | Chrome native profile setting and B at 320. Completed all six stages at both settings                                                                         | PASS              |
| Actual screen-reader speech                         | No screen reader operated. AX inspection cannot demonstrate speech, order of spoken announcements or live region behavior in AT                               | NOT RUN           |

No full WCAG claim. Earlier user checklist evidence is historical (§12). To supplement coverage, start the final preview, open a fresh Firefox or WebKit session at the printed URL and repeat FIT-48 at 375 and 1440. With NVDA and Chrome or Firefox, activate Skip, search phone, select a product, add it, open Cart and apply JUNIOR10. Listen for count and operation changes. Enter on blank shipping fields, confirm the first label, error and summary are spoken. Use sample values, review, edit, confirm, check the ID, total and simulation notice, then Tab to Continue Shopping. Check zoom and 320 px reflow. Record OS, browser and reader versions and actual announcements. These supplemental checks are outside the original basic keyboard requirement.

## 10. Final requirements traceability

### Original inventory and final evidence

The [Vietnamese source](project-requirements.md) has eight numbered sections and no requirement IDs. The 23 row IDs below are **derived for this report**. A decimal after §2, §3 or §6 identifies the bullet position. Criteria reference P9-AC suffixes. Each row includes the implementation, required outcome and current evidence. Historical exceptions are given as context and remain separate from current assignment verification. **23 PASS, 0 FAIL, 0 PARTIAL, 0 BLOCKED, 0 NOT RUN, 0 NOT APPLICABLE** on these mandatory rows.

| ID  | Source | Requirement and acceptance condition                                                 | Phase and implementation                                            | AC         | Method and evidence                          | Status | Open issue or historical context |
| --- | ------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ---------- | -------------------------------------------- | ------ | -------------------------------- |
| O1  | §1     | End-to-end client demo, no real payment or backend                                   | P4–8 AppRoutes, useCheckout                                         | 25, 37     | FIT-48 B H, GET-only inspection              | PASS   | None                             |
| F1  | §2.1   | Cards with image, name, price, rating, stock status and loading/error/empty          | P3–4 ProductListPage, ProductGrid, ProductCard                      | 10, 24     | FIT-01–03 L U B                              | PASS   | P4 exception preserved           |
| F2  | §2.2   | Name search, category, price sort, pagination and URL                                | P5 ProductListPage, useProductListing, product.service              | 11, 12     | FIT-04–12 L S B H                            | PASS   | P5 scope preserved               |
| F3  | §2.3   | Detail route, images, description, price, stock, quantity and invalid IDs            | P6 ProductDetailPage, utils/product-detail                          | 13         | FIT-13–20 D R N                              | PASS   | None                             |
| F4  | §2.4   | Add, remove, update, count units, sum prices and persist through reload              | P7 CartPage, CartProvider, cart-storage                             | 14–17      | FIT-21–30 C K B                              | PASS   | None                             |
| F5  | §2.5   | Validate name, email, phone and address, show payable total                          | P8–9 ShippingFields, checkout.schema, CheckoutSteps, PriceBreakdown | 18, 19     | FIT-34–39 X V B                              | PASS   | None                             |
| F6  | §2.6   | Simulate order, show confirmation and ID, empty after success                        | P8 useCheckout, utils/order, OrderConfirmationPage                  | 20, 22     | FIT-41–44 X O B H                            | PASS   | None                             |
| F7  | §2.7   | Responsive desktop/mobile, operation notices and API errors                          | P3–8 MainLayout, Header, Footer, ErrorState, reducer                | 23, 39, 42 | FIT-45–47 B N C and §9                       | PASS   | P3 and P5 preserved              |
| B1  | §3.1   | One line per ID, integer 1 through stock on purchasable lines                        | P6–8 ProductDetailPage, utils/cart, isOrderable                     | 14–16, 21  | FIT-19–25, 31 K C N                          | PASS   | Zero stock retained but blocked  |
| B2  | §3.2   | Shipping $5 below $100 merchandise and free from $100                                | P9 utils/pricing, PriceBreakdown                                    | 16, 19, 21 | O at 99.99 and 100, X N H                    | PASS   | None                             |
| B3  | §3.3   | JUNIOR10 takes 10% merchandise only up to $20                                        | P9 CartPage, reducer, utils/pricing                                 | 16, 19, 21 | O at 1.04/1.05, 200/240, X B H               | PASS   | None                             |
| B4  | §3.4   | Total = subtotal − discount + shipping, two decimals                                 | P7–9 utils/cart, format-price, pricing, order.schema                | 16, 19, 20 | FIT-27, 32, 38, 40, 42 K O X H               | PASS   | None                             |
| B5  | §3.5   | Prevent empty or invalid checkout                                                    | P8 CheckoutPage, checkout.schema, useCheckout                       | 18, 22     | FIT-33–37 V X N                              | PASS   | None                             |
| T1  | §4     | React, TypeScript, Vite, React Router, Git                                           | P1 package.json, main.tsx, AppRoutes                                | 01, 02, 36 | Git, installed versions, typecheck and build | PASS   | None                             |
| T2  | §4     | Fetch or Axios, CSS/SCSS or Tailwind                                                 | P2–3.5 axios-instance, index.css, vite.config.ts                    | 02, 23     | Axios unit tests, CSS build, B H             | PASS   | None                             |
| T3  | §4     | Zustand or Context + useReducer for cart                                             | P7 CartProvider, useCart, utils/cart                                | 15, 17     | Static inspection and C K                    | PASS   | None                             |
| A1  | §5     | DummyJSON list, detail, search, categories, category products and price sort         | P2–6 services/product.service and category.service                  | 23, 34     | API-01–06, S Q H                             | PASS   | None                             |
| A2  | §5     | Client-managed cart and simulated orders without relying on provider writes          | P7–8 cart-storage, order.schema, OrderConfirmationPage              | 17, 20, 43 | FIT-29, 43–44 B X and traffic review         | PASS   | History state required           |
| E1  | §6.1   | Separate pages, components, services, hooks, types and utilities with clear TS types | P1–8 src folders, inferred schemas and unions                       | 02, 26     | §4 source review, §6 compiler checks         | PASS   | None                             |
| E2  | §6.2   | Loading, failure, empty, search debounce and race avoidance                          | P2–6 useProductListing, ProductListPage, QueryProvider              | 23, 24     | FIT-02–06, 17, 45–46 L Q N                   | PASS   | None                             |
| E3  | §6.3   | Synchronize all discovery parameters with Back and Forward                           | P5 utils/product-listing-state, ProductListPage                     | 11, 12, 38 | FIT-11–12 P L B N                            | PASS   | None                             |
| E4  | §6.4   | Respect stock, recover bad storage and handle disappeared products                   | P7–8 cart-storage, utils/cart, services/checkout                    | 17, 21     | FIT-23, 30–32, 40 K C X N                    | PASS   | None                             |
| E5  | §6.5   | Validation, semantic HTML, labels, alt and basic keyboard navigation                 | P3–9 MainLayout, UI, product, checkout                              | 18, 40     | U D V X and §9 keyboard and AX               | PASS   | P3 evidence preserved            |

### Other classifications and historical cross-reference

- **§4 recommendations** are implemented. RHF and Zod (X V), TanStack Query (Q) and Vitest (suite) are recommended technologies. Axios, Tailwind and Context with useReducer are the chosen permitted alternatives. No migration to Zustand is necessary.
- **§5 reference** `/carts/1` describes example data only. No persistent write or provider cart is necessary. The six product endpoints map in source order to API-01–06. API-07 and API-09–11 plus cross-page checks remain required by the existing verifier. API-08 is optional.
- **§7 optional** skeletons already exist. Wishlist, demo login and dark mode remain excluded. **§8** is a sample UI, represented by local design references and NovaStore Blue. No external design parity claim. These items are outside the 23-row denominator.
- **Earlier IDs** remain project evidence. `git show 124948b:docs/phase-2-final-report.md` recovered REQ-01–06 (environment, Axios, errors, typing and validation), REQ-07–13 (operations, pagination and sort), REQ-14–18 (keys, hooks, configuration, retries and cancellation), REQ-19–20 (tests and documentation). They inform T2, A1, E1–2 and §6, §13. P3-REQ-011 and P4-AC-08 inform E5 and F1. P5-FR-01–11 and 13–14 cover F2/E2/E3/A1. P6-AC-01–24 map to F3/B1. P7 superseded the P6 disabled Add state and supplies P7-AC-01–40 for F4/B1/E4. P8-AC-01–41 cover F5/F6/B5/A2, with AC-24 and 30 now including §3 fees and discount. Historical totals are not added to current ones.
- **Stock reassessment**. §2.1 requires “trạng thái tồn kho” (stock status). The badge meets this wording, and detail shows the count. §3.1 and §6.4 are enforced for new additions, changes and ordering. As accepted in P7, later zero stock retains an unavailable line and blocks it from purchase. A 404 on checkout blocks and offers retry/removal. The newer evidence resolves the present interpretation only.

## 11. Acceptance criteria and Definition of Done

Each P9 status below evaluates the requested check. “No” means no outstanding block. X3–X5 denote the unchanged historical decisions in §12. An assessed limitation is distinct from a successful execution of the omitted check.

### Phase 9 acceptance criteria

**50 PASS.** Zero failed, partial, blocked, not run or not applicable. This counts current Phase 9 checks only.

| ID       | Criterion                      | Verification method                                 | Evidence                     | Status | Block | Historical context |
| -------- | ------------------------------ | --------------------------------------------------- | ---------------------------- | ------ | ----- | ------------------ |
| P9-AC-01 | Git baseline                   | Read status, log, branches and tags                 | §2 feae460                   | PASS   | No    | None               |
| P9-AC-02 | Environment and dependencies   | Inspect versions, env and lock                      | §2, §6                       | PASS   | No    | None               |
| P9-AC-03 | Historical test baseline       | Run full suite before edits                         | 417/417                      | PASS   | No    | None               |
| P9-AC-04 | Prior documentation            | Review all phase reports                            | §2 and §12                   | PASS   | No    | None               |
| P9-AC-05 | Original source                | Inspect user-supplied Vietnamese document           | §10 all eight sections       | PASS   | No    | None               |
| P9-AC-06 | Inventory                      | Extract mandatory rules and classify optional items | §10, 23 rows                 | PASS   | No    | None               |
| P9-AC-07 | Scope                          | Compare assignment and diff                         | §2 and §13                   | PASS   | No    | None               |
| P9-AC-08 | Preserve exceptions            | Cross-check P3–5 records                            | §12                          | PASS   | No    | X3, X4, X5         |
| P9-AC-09 | Integration plan               | Map risks, data and oracles                         | §3, 48 groups                | PASS   | No    | None               |
| P9-AC-10 | Product listing                | Render and inspect states                           | FIT-01–03                    | PASS   | No    | X4                 |
| P9-AC-11 | Discovery controls             | Search, filter, sort and paginate                   | FIT-04–10                    | PASS   | No    | None               |
| P9-AC-12 | URL synchronization            | Check links, reload and history                     | FIT-11–12, TA-002            | PASS   | No    | None               |
| P9-AC-13 | Detail                         | Open, validate and retry                            | FIT-13–20                    | PASS   | No    | None               |
| P9-AC-14 | Add to Cart                    | Exercise limits and merge                           | FIT-19–23                    | PASS   | No    | None               |
| P9-AC-15 | Shopping Cart                  | Adjust, remove and reload                           | FIT-24–29                    | PASS   | No    | None               |
| P9-AC-16 | Cart arithmetic                | Compare units, cents, shipping and code             | FIT-27, 32, O X              | PASS   | No    | None               |
| P9-AC-17 | Persistence and recovery       | Restore, corrupt and deny storage                   | FIT-29–30, K C X             | PASS   | No    | None               |
| P9-AC-18 | Checkout validation            | Submit valid and invalid data                       | FIT-33–37                    | PASS   | No    | None               |
| P9-AC-19 | Review                         | Compare and edit normalized fields and charges      | FIT-38–40                    | PASS   | No    | None               |
| P9-AC-20 | Confirmation                   | Check snapshot, ID and history                      | FIT-42–44                    | PASS   | No    | None               |
| P9-AC-21 | Stock and price                | Change fresh responses during checks                | FIT-23, 31–32, 40            | PASS   | No    | None               |
| P9-AC-22 | Duplicate prevention           | Activate repeatedly during delayed GET              | FIT-41, B X                  | PASS   | No    | None               |
| P9-AC-23 | Runtime and API error handling | Inject invalid and failed reads                     | FIT-45–46                    | PASS   | No    | None               |
| P9-AC-24 | Loading, error and empty       | Defer, reject and recover                           | FIT-02–03, 17, 28            | PASS   | No    | None               |
| P9-AC-25 | End-to-end purchase            | Exercise production routes                          | FIT-48 B H                   | PASS   | No    | None               |
| P9-AC-26 | Independent audit              | Trace architecture and state                        | §4, 20 areas                 | PASS   | No    | None               |
| P9-AC-27 | Classified findings            | Check evidence, cause and disposition               | §4 register                  | PASS   | No    | None               |
| P9-AC-28 | Mandatory fixes                | Reproduce and retest                                | §5 and §6                    | PASS   | No    | None               |
| P9-AC-29 | Regression evidence            | Compare red runs with green runs                    | §5–9                         | PASS   | No    | None               |
| P9-AC-30 | Scope retained                 | Inspect code and dependencies                       | §13                          | PASS   | No    | None               |
| P9-AC-31 | Automated suite                | Execute Vitest                                      | §6, 429/429                  | PASS   | No    | None               |
| P9-AC-32 | Test integrity                 | Inspect all test diffs                              | §6, §13                      | PASS   | No    | None               |
| P9-AC-33 | Quality gates                  | Execute established commands                        | §6, 8/8                      | PASS   | No    | None               |
| P9-AC-34 | Required live checks           | Run unchanged live script                           | §7, 13/13                    | PASS   | No    | None               |
| P9-AC-35 | Optional API classification    | Inspect conditional logic and results               | §7 API-08                    | PASS   | No    | None               |
| P9-AC-36 | Production build               | Run tsc and Vite                                    | §6 bundle                    | PASS   | No    | None               |
| P9-AC-37 | Production preview             | Drive built app in browsers                         | §8 B H                       | PASS   | No    | None               |
| P9-AC-38 | Navigation and recovery        | Direct, reload, history and fallback                | FIT-11–16, 44, 47            | PASS   | No    | None               |
| P9-AC-39 | Five viewport widths           | Measure and interact                                | §9 matrix                    | PASS   | No    | X5                 |
| P9-AC-40 | Accessibility evidence         | Keyboard, AX, contrast and zoom                     | §9 limits explicit           | PASS   | No    | X3, X5             |
| P9-AC-41 | Browser coverage report        | Inventory and compare sessions                      | §8 two executed, two not run | PASS   | No    | X5                 |
| P9-AC-42 | Console and network            | Inspect runtime and resource events                 | §8 N, TA-008                 | PASS   | No    | None               |
| P9-AC-43 | Security and privacy           | Inspect data paths, traffic and audit               | §4, §6, §8                   | PASS   | No    | None               |
| P9-AC-44 | Performance and bundle         | Measure build and observe GETs                      | §4, §6                       | PASS   | No    | None               |
| P9-AC-45 | Final traceability             | Join rules to implementation and evidence           | §10                          | PASS   | No    | None               |
| P9-AC-46 | README                         | Compare commands, routes, scope and limits          | §13                          | PASS   | No    | None               |
| P9-AC-47 | Primary report                 | Check all 15 sections                               | This document                | PASS   | No    | None               |
| P9-AC-48 | Open issues                    | Classify residual observations                      | §4, §12                      | PASS   | No    | None               |
| P9-AC-49 | Git review                     | Read diff, status and pending files                 | §13                          | PASS   | No    | None               |
| P9-AC-50 | Assessment and handoff         | Evaluate decision rules and prepare closure         | §14–15                       | PASS   | No    | None               |

### Phase 9 Definition of Done

**18 PASS** with no outstanding technical condition.

| ID        | Condition                                  | Evidence    | Status |
| --------- | ------------------------------------------ | ----------- | ------ |
| P9-DOD-01 | Preflight and baseline                     | §2 and §6   | PASS   |
| P9-DOD-02 | Original requirements and scope review     | §2 and §10  | PASS   |
| P9-DOD-03 | Integration matrix                         | §3          | PASS   |
| P9-DOD-04 | Mandatory integration tests                | FIT-01–48   | PASS   |
| P9-DOD-05 | Independent audit                          | §4          | PASS   |
| P9-DOD-06 | No mandatory open defect                   | §4 register | PASS   |
| P9-DOD-07 | Remediation and regression                 | §5–6        | PASS   |
| P9-DOD-08 | Required automation                        | 429/429     | PASS   |
| P9-DOD-09 | Eight quality gates                        | §6          | PASS   |
| P9-DOD-10 | Thirteen required live checks              | §7          | PASS   |
| P9-DOD-11 | Build and preview                          | §6 and §8   | PASS   |
| P9-DOD-12 | Browser verification in available browsers | §8          | PASS   |
| P9-DOD-13 | Responsive verification                    | §9          | PASS   |
| P9-DOD-14 | Accessibility assessment and exceptions    | §9 and §12  | PASS   |
| P9-DOD-15 | Requirements traceability                  | §10         | PASS   |
| P9-DOD-16 | README and primary report                  | §13         | PASS   |
| P9-DOD-17 | Git review and readiness assessment        | §13–14      | PASS   |
| P9-DOD-18 | User handoff prepared                      | §15         | PASS   |

### Final project acceptance criteria

**15/15 PASS.** FPA-01–14 reflect technical evidence. FPA-15 records the user's explicit decision on 2026-12-27.

| ID     | Criterion                                | Evidence or dependency                   | Status |
| ------ | ---------------------------------------- | ---------------------------------------- | ------ |
| FPA-01 | Mandatory functionality                  | §10                                      | PASS   |
| FPA-02 | Evidence of compliance                   | §3 and §10                               | PASS   |
| FPA-03 | Complete purchasing journey              | FIT-48                                   | PASS   |
| FPA-04 | Automated testing                        | §6                                       | PASS   |
| FPA-05 | Integration testing                      | §3                                       | PASS   |
| FPA-06 | Browser verification                     | §8                                       | PASS   |
| FPA-07 | Responsive verification                  | §9                                       | PASS   |
| FPA-08 | Accessibility and exceptions assessed    | §9 and §12                               | PASS   |
| FPA-09 | No mandatory security or privacy blocker | §4, §8                                   | PASS   |
| FPA-10 | Dependency security assessed             | §6 audit                                 | PASS   |
| FPA-11 | Production build and preview             | §6, §8                                   | PASS   |
| FPA-12 | Technical documentation                  | §13                                      | PASS   |
| FPA-13 | No open mandatory defect                 | §4–5                                     | PASS   |
| FPA-14 | Transparent limits and exceptions        | §12                                      | PASS   |
| FPA-15 | Official user acceptance                 | Explicit user decision, 2026-12-27 (§15) | PASS   |

### Final project Definition of Done

**3 PASS and 7 PENDING.** Only acceptance and documentation closure are complete. The remaining conditions require verified Git and release operations.

| ID        | Closure condition                         | Evidence or remaining action                                                     | Status  |
| --------- | ----------------------------------------- | -------------------------------------------------------------------------------- | ------- |
| FP-DOD-01 | All nine phases officially accepted       | User confirmed P1–8 and accepted P9 on 2026-12-27                                | PASS    |
| FP-DOD-02 | All project criteria satisfied or covered | FPA-01–15 PASS, historical exceptions preserved                                  | PASS    |
| FP-DOD-03 | Documentation closure                     | README and this report record acceptance, date, limitations and outstanding work | PASS    |
| FP-DOD-04 | Final code committed                      | Reviewed commit                                                                  | PENDING |
| FP-DOD-05 | Phase 9 merged into develop               | Merge                                                                            | PENDING |
| FP-DOD-06 | Develop verification                      | Post-merge results                                                               | PENDING |
| FP-DOD-07 | Develop merged into main                  | Merge                                                                            | PENDING |
| FP-DOD-08 | Main verification                         | Final results                                                                    | PENDING |
| FP-DOD-09 | Release version and tag                   | User-selected version and tag                                                    | PENDING |
| FP-DOD-10 | Clean tree and project closure            | Final status and cleanup                                                         | PENDING |

## 12. Known limitations and acceptance exceptions

- **X3**. P3-REQ-011, parent AC-024 and AC-024.c–e retain the accepted evidence exception for contrast, zoom/reflow and assistive technology. DoD-11 and DoD-14 remain exceptions. Historical user checklist 36/36 does not recover missing measurements. Knowledge check 16/20, four-question retest waived. Current evidence is separate.
- **X4**. P4-AC-08 and P4-DOD-09 remain PARTIAL with accepted exceptions, including 4A-F-01, numeric quantity on cards and missing original traceability at the time. See §10 for today's stock assessment. No retroactive upgrade.
- **X5**. P5-FR-12/P5-AC-12 (reduced responsive/accessibility verification) and P5-FR-15/P5-AC-16 (reduced browser coverage) remain PARTIAL. The historical user smoke was 15/15 within that scope. API-08 is a provider limitation, not an application waiver. P5A3-F-05 remains deferred. No new P6, P7 or P8 exception. No new acceptance exception requested.
- **Open observations**. Favicon 404 and repeated combined candidate downloads. No unresolved mandatory defect. Firefox, Safari/WebKit and actual screen-reader output remain unverified. The release assessment requires execution in available browsers and the assignment's basic keyboard support. It makes no independent claim for those gaps.
- **Operational limits**. No stock reservation, cross-tab reconciliation or server authenticity. Cart restore uses latest-known data. Write failure may leave older items on disk. Unavailable lines can stay visible in totals but cannot be ordered. A receipt requires matching history state and Web Crypto UUID creation requires a secure context. Use test details only.
- **Assumptions**. Coupon entry is in Cart, trimmed and case-sensitive, optional per purchase, memory-only to preserve the version 1 persistence contract. Reapply after reload. Shipping is based on subtotal before discount. The explicit user decision governs nearest-cent rounding. Phone format checks 7–15 digits with optional leading plus and common separators. System font fallbacks remain. Out-of-scope features are listed in §2 and §10.

## 13. Final documentation and Git review

- [README](../README.md) covers setup, environment, stack, routes, actual features, architecture, pricing, storage, API references, tests, production verification, limitations, exceptions and all phase links. This is the only new phase report. The [assignment](project-requirements.md) is a separate user-supplied source. No edits to prior reports, design references or Postman assets.
- `pnpm.cmd exec prettier --check docs/project-requirements.md` initially returned 1. A Node comparison against Prettier output removed only Markdown list markers, table alignment padding and whitespace differences for comparison and asserted identical remaining text before writing (exit 0). All eight headings, wording, rules, links and table values preserved. No requirement changed to fit the implementation.
- Reviewed `git status --short --branch`, `git diff --stat`, `git diff` by path, `git diff --cached --stat`, both whitespace gates and untracked contents separately. Branch remains `feat/phase-9-final-integration-verification` at feae460. **24 tracked files modified, 317 insertions and 105 deletions**, plus **four untracked**. The staged diff is empty. Tracked diff stats exclude new files.
- Tracked source under src includes components/checkout/{CheckoutSteps,OrderSummary}, components/common/Header, components/product/ProductCard, hooks/useCheckout, pages/{CartPage,ProductDetailPage,ProductListPage}, providers/CartProvider, schemas/order.schema, services/{checkout,product.service}, utils/{cart,order}. Also README.md, tsconfig.app.json and eight test files under integration (ProductDetailPage, checkout, phase-3-ui, product-listing) and unit (cart, order, scripts/cross-page-api-checks, services/product.service).
- Untracked files intended for review are `docs/project-requirements.md`, `docs/phase-09-final-integration-verification.md`, `src/utils/pricing.ts` and `src/components/checkout/PriceBreakdown.tsx`. No unrelated change, lockfile change, exposed secret, real customer record, added console logging or verification artifact found. Only .env.example tracked. Normal build output remains ignored. Removed isolated test profiles, screenshots, runner and temporary baseline output. Neither preview is running.
- Proposed commit scope covers §3 pricing, integration and accessibility fixes, effective TypeScript settings, tests, assignment and documentation. Nothing staged, committed, switched, merged, tagged, pushed or deleted from Git by the agent.
- A read-only Node check (exit 0) counted all 15 sections, verified contiguous IDs and statuses in the five indexed matrices, checked FIT references against all 23 requirement groups and resolved 29 local Markdown links. The proposed file list matched all 28 working-tree paths. A separate content check covered trailing whitespace and common secret patterns in these files, including untracked ones.

## 14. Release readiness assessment

| Check                                                         | Disposition                                                    |
| ------------------------------------------------------------- | -------------------------------------------------------------- |
| Mandatory features, business rules and technical traceability | PASS, §3 and §10                                               |
| Tests, live API, security and dependencies                    | PASS, §4, §6 and §7                                            |
| Production build, preview and browser integration             | PASS, §6 and §8                                                |
| Responsive and basic accessibility                            | PASS for assignment scope, §9. Separate evidence gaps retained |
| Documentation, diff and pending files                         | PASS for handoff, §13                                          |
| Mandatory blockers or new exceptions                          | None                                                           |
| Official acceptance and documentation                         | PASS on 2026-12-27, §15                                        |
| Git and release closure                                       | PENDING, FP-DOD-04–10                                          |

**ACCEPTED FOR FINAL GIT CLOSURE.** The private package still declares `0.0.0`. The latest local tag is `v0.8.0`. The recommended next version is `1.0.0` with annotated tag `v1.0.0`. No version change, merge, tag or release has occurred.

## 15. Final user acceptance and closure

### Decision recorded on 2026-12-27 (Asia/Bangkok)

The user explicitly accepted **Phase 9 — Final Integration & Verification** and the **Mini E-Commerce project for final Git closure**. They confirmed 429/429 tests, 8/8 gates, 13/13 required live checks, 48/48 integration groups, 23/23 mandatory requirement groups, 5/5 viewport widths, 50/50 Phase 9 criteria, 18/18 Phase 9 DoD and zero outstanding mandatory blockers.

The user preserved all previous acceptance exceptions and acknowledged the independent browser-engine and screen-reader gaps, favicon 404, coupon persistence behavior and DummyJSON limitations in §12. No new exception was requested or granted.

**Step 9.15 review.** Only README.md and this report changed during acceptance recording. The eight §6 gates passed on the feature branch, including 429 tests across 23 files. The §7 live command exited 0 twice on 2026-12-27. At 16:06:39.750 UTC all 13 required checks passed and optional API-08 timed out. At 16:11:28.637 UTC all 13 passed again and API-08 returned UNSUPPORTED (23 vs 16). Browser and responsive evidence is from the accepted Phase 9 runs in §8–9. No post-merge verification has taken place.

### Manual PowerShell procedure for the remaining work

All commands below are for the user. Run the blocks in order in one PowerShell session. Stop on any unexpected change, nonzero exit, merge conflict, test failure or unsuccessful preview check. Record each branch SHA and outcome. Approval of the current working tree does not certify a later merge or tag.

#### 1. Review the accepted feature branch

```powershell
Set-Location -LiteralPath 'D:\FE2\mini-ecommerce'
$feature = 'feat/phase-9-final-integration-verification'
if ((git branch --show-current) -ne $feature) { throw 'Unexpected branch' }
git status --short --branch
git diff --stat
git diff
git diff --check
git diff --cached --stat
git ls-files --others --exclude-standard
git for-each-ref --format='%(refname:short)' refs/tags
```

Check the 24 modified files and four untracked files against §13. Confirm that staging is empty and the local release tag is unused. Review the new files separately since ordinary diff omits them.

#### 2. Stage the 28 reviewed paths and inspect the complete patch

```powershell
git add -- README.md tsconfig.app.json docs/project-requirements.md docs/phase-09-final-integration-verification.md
git add -- src/components/checkout/CheckoutSteps.tsx src/components/checkout/OrderSummary.tsx src/components/checkout/PriceBreakdown.tsx src/components/common/Header.tsx src/components/product/ProductCard.tsx
git add -- src/hooks/useCheckout.ts src/pages/CartPage.tsx src/pages/ProductDetailPage.tsx src/pages/ProductListPage.tsx src/providers/CartProvider.tsx src/schemas/order.schema.ts src/services/checkout.ts src/services/product.service.ts src/utils/cart.ts src/utils/order.ts src/utils/pricing.ts
git add -- tests/integration/ProductDetailPage.test.tsx tests/integration/checkout.test.tsx tests/integration/phase-3-ui.test.tsx tests/integration/product-listing.test.tsx tests/unit/cart.test.ts tests/unit/order.test.ts tests/unit/scripts/cross-page-api-checks.test.ts tests/unit/services/product.service.test.ts
git diff --cached --stat
git diff --cached
git diff --cached --check
if ($LASTEXITCODE -ne 0) { throw 'Staged whitespace errors' }
if (@(git diff --cached --name-only).Count -ne 28) { throw 'Review staged paths' }
git status --short
```

#### 3. Commit Phase 9 after reviewing the staged changes

```powershell
git commit -m "fix(store): reconcile assignment pricing and verify the purchase flow"
if ($LASTEXITCODE -ne 0) { throw 'Phase 9 commit failed' }
git log -1 --oneline
git status --short --branch
```

#### 4. Prepare package metadata on the feature branch if selecting v1.0.0

Use a separate version commit before both merges so both branches verify the same package version. The root version in package.json uses no leading v. The current pnpm lockfile does not declare a root version. No dependency, lockfile, privacy flag or automatic Git tag change is expected. Review the diff before staging.

```powershell
if (git status --porcelain) { throw 'Expected a clean feature branch' }
if (git for-each-ref --format='%(refname)' refs/tags/v1.0.0) { throw 'Tag already exists' }
node -e "const fs=require('node:fs'); const f='package.json'; const p=JSON.parse(fs.readFileSync(f,'utf8')); if(p.version!=='0.0.0'||p.private!==true) throw Error('Check package metadata'); p.version='1.0.0'; fs.writeFileSync(f,JSON.stringify(p,null,2)+'\n')"
if ($LASTEXITCODE -ne 0) { throw 'Version update failed' }
git diff -- package.json pnpm-lock.yaml
git status --short
```

If the sole change is the intended package version, continue.

```powershell
git add -- package.json
git diff --cached --check
if ($LASTEXITCODE -ne 0) { throw 'Review version diff' }
git diff --cached
git commit -m "chore(release): prepare v1.0.0"
if ($LASTEXITCODE -ne 0) { throw 'Version commit failed' }
git status --short --branch
```

#### 5. Define the release checks once

```powershell
function Invoke-NovaStoreVerification {
    param([string]$ExpectedBranch)
    if ((git branch --show-current) -ne $ExpectedBranch) { throw 'Unexpected branch' }
    if (git status --porcelain) { throw 'Review outstanding changes' }
    $pkg = Get-Content -Raw -LiteralPath package.json | ConvertFrom-Json
    if ($pkg.version -ne '1.0.0' -or $pkg.private -ne $true) { throw 'Check package metadata' }
    git log -1 --oneline
    foreach ($task in 'typecheck','lint','format:check','test','build') {
        pnpm.cmd run $task
        if ($LASTEXITCODE -ne 0) { throw "Failed script $task" }
    }
    pnpm.cmd audit
    if ($LASTEXITCODE -ne 0) { throw 'Dependency audit failed' }
    git diff --check
    if ($LASTEXITCODE -ne 0) { throw 'Working tree check failed' }
    git diff --cached --check
    if ($LASTEXITCODE -ne 0) { throw 'Index check failed' }
    $output = node --experimental-strip-types ./scripts/verify-live-api.mjs
    $exitCode = $LASTEXITCODE
    $output
    $summary = ($output -join [Environment]::NewLine | ConvertFrom-Json).summary
    if ($exitCode -ne 0 -or $summary.requiredChecks -ne 13 -or $summary.requiredPassed -ne 13) {
        throw 'Review required live API results'
    }
    if (git status --porcelain) { throw 'Check generated changes' }
}
Invoke-NovaStoreVerification $feature
```

#### 6. Merge into develop and verify

```powershell
git switch develop
if ($LASTEXITCODE -ne 0) { throw 'Switch to develop failed' }
git merge --no-ff $feature -m "Merge Phase 9 final integration and verification"
if ($LASTEXITCODE -ne 0) { throw 'Review develop merge' }
Invoke-NovaStoreVerification develop
pnpm.cmd run preview --host 127.0.0.1 --port 48179 --strictPort
```

Open http://127.0.0.1:48179/ in a fresh profile. Search, filter and page, open a stocked product, add and adjust quantity, apply JUNIOR10, and compare the cart and review. Use synthetic shipping details. Confirm once, check the receipt ID, total and empty cart, then reload and verify history recovery. Stop preview with Q and Enter. Proceed only after verifying 429 passing tests, all eight gates, 13 required API checks and the purchase journey.

#### 7. Merge verified develop into main and repeat the same checks

```powershell
if (git status --porcelain) { throw 'Review develop changes' }
git switch main
if ($LASTEXITCODE -ne 0) { throw 'Switch to main failed' }
git merge --no-ff develop -m "Merge verified Mini E-Commerce v1.0.0"
if ($LASTEXITCODE -ne 0) { throw 'Review main merge' }
Invoke-NovaStoreVerification main
$verifiedMain = git rev-parse HEAD
pnpm.cmd run preview --host 127.0.0.1 --port 48179 --strictPort
```

Repeat the step 6 browser journey on main and stop the preview. Verify the exact commit before tagging.

#### 8. Create and verify the annotated local release tag

```powershell
if ((git branch --show-current) -ne 'main' -or (git rev-parse HEAD) -ne $verifiedMain) { throw 'Reverify main' }
if (git status --porcelain) { throw 'Expected a clean main' }
if ((Get-Content -Raw -LiteralPath package.json | ConvertFrom-Json).version -ne '1.0.0') { throw 'Version mismatch' }
git merge-base --is-ancestor develop HEAD
if ($LASTEXITCODE -ne 0) { throw 'Develop is not merged' }
git tag -a v1.0.0 $verifiedMain -m "Mini E-Commerce 1.0.0"
if ($LASTEXITCODE -ne 0) { throw 'Tag creation failed' }
if ((git rev-parse 'v1.0.0^{commit}') -ne $verifiedMain) { throw 'Tag target mismatch' }
git show --no-patch v1.0.0
```

#### 9. Verify ancestry, remove the merged local feature branch and inspect final status

```powershell
git merge-base --is-ancestor $feature develop
if ($LASTEXITCODE -ne 0) { throw 'Feature is not merged into develop' }
git merge-base --is-ancestor $feature main
if ($LASTEXITCODE -ne 0) { throw 'Feature is not merged into main' }
git branch -d $feature
if ($LASTEXITCODE -ne 0) { throw 'Review branch cleanup' }
git branch -vv
git log --oneline --graph --decorate -8
git status --short --branch
if (git status --porcelain) { throw 'Project closure still pending' }
```

Only record FP-DOD-04–10 as satisfied after the associated results have been verified. Keep the tag on the tested commit. Remote publication requires a separate explicit request.
