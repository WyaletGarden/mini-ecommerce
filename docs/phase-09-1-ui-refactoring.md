# Phase 9.1 — NovaStore Blue UI refactoring

## 1. Executive summary

The storefront now follows the NovaStore Blue references across discovery, product detail, cart, shipping, review and confirmation. The cart and checkout retain separate routes, with customer data confined to the two checkout steps. The receipt shows the verified order, including its actual creation time, line items and final amounts.

The final suite passed 435 tests, up from 429. All eight quality gates and 13 required live checks passed. Two live browser journeys, controlled recovery cases and 36 Chrome page/viewport checks found no remaining mandatory blocker. The visual verdict is **ACCEPTABLE DEVIATION** for each view, for the reasons in §§11 and 17. [Compare the baseline](design/verification/baseline.webp) with the [final 1440 px views](design/verification/views-1440.webp). Acceptance remains with the user.

## 2. Baseline verification

2026-12-29, Asia/Bangkok. Clean `refactor/stitch-ui-alignment` at `b0b3fe3d0c4c5f2bf307e37be839f8e4f00d87fc`. Read-only tag inventory via `git for-each-ref refs/tags` showed v0.3.0 through v0.9.0 in minor increments. Package 0.0.0, Node 26.13.1, pnpm 12.23.0. PowerShell blocked the pnpm.ps1 shim, so checks use pnpm.cmd as in the README. The branch matches the brief. No unrelated edits or index entries.

Reviewed the [assignment](project-requirements.md), README, Phase 1–9 records including 3.5, sources, scripts and tests. [Phase 9 §1](phase-09-final-integration-verification.md) records 48/48 integration groups, 23/23 requirement groups, 50/50 criteria, 18/18 completion checks, 15/15 project criteria and zero mandatory blockers. These are historical results, distinct from this run. The prior exceptions for Phases 3–5 and the Phase 9 pricing decision stand. Reproduced 429/429 in 23 files, 8/8 gates and 13/13 required live checks before source edits (§13). Captured six baseline production views in isolated Chrome, with the smartphone category, first product and a second live item. The original checkout capture was during the entry check.

## 3. Stitch design analysis

The four [PNG exports](design/screens/) are authoritative for composition. Read their corresponding [HTML files](design/prototypes/) and [DESIGN.md](design/DESIGN.md). Each export has a 34 px shipping strip and approximately 80 px translucent header with logo, navigation, search and bag. No footer appears in the PNGs. HTML uses a fixed header, 112 px content offset and centered 1280 px wrapper. Preserve the existing functional footer. The grey “img” placeholder and serif-looking fallback in the exports conflict with the specified brand typography. Use a real mark, Plus Jakarta Sans for display and prices, Inter for controls and body.

- Use the HTML and YAML palette over the guide's alternative slate prose. Canvas #faf8ff, white panels, #f2f3ff low, #eaedff controls, #dae2fd separators, #131b2e ink, #434655 secondary text, #737686 outline. Primary #004ac6, bright #2563eb, green #006c4a, mint #82f5c1, amber #784b00 and error #ba1a1a. Use color with labels or symbols.
- Display 48/56, mobile 32/40. Headings 32/40, 24/32 and 18/26. Titles 16/24. Body 16/26, 14/22 and 12/18. Labels 11–14. Weights 400–700. Prices 16/22 and 22/28 with display scale on detail. Use 4 px steps with 8/16/24/32/40 px spacing, 16/24/32 px gutters by viewport. 12 conceptual desktop columns, 8 tablet, 4 mobile. 640, 768, 1024 and 1280 px Tailwind transitions.
- 8 px compact controls, 12 px fields and media, 16 px cards, 24 px large surfaces, full pills. Soft 1–3 px resting shadows, 10–15 px hover diffusion and 2 px lift. Filled blue, tinted secondary, white outline and ghost actions. 44–48 px main targets. Pale fields, blue focus, red errors. Outlined icons, green success and dark selected chips.
- Listing has a 416 px gradient hero with 48 px insets, 320 px inset image, 40 px section rhythm, chips, 288 px rail, 24 px gutter and 904 px catalog. Four cards per row with 16 px gaps, 12 px padding and square art. Detail starts near y=160, with two 592 px columns, 32 px gap, four thumbnails across, price block, stepper, paired actions and lower description.
- Cart/checkout has an 88 px progress row, 32 px gap, 8/4 panels (about 803/389 px), 24 px padding, 80 px thumbnails, 120 px line rhythm, paired form fields and a tall summary. Confirmation starts with a horizontal success banner and 80 px check, feedback strip, same 8/4 split, three metadata tiles and highlighted total. On smaller screens prioritize readable stacked content and full-width actions.

## 4. Visual gap analysis

Each file stem below identifies both the PNG and HTML. The baseline observations come from production captures and the source before editing.

| ID  | Area       | Before                         | Stitch target                              | File                          | Discrepancy              | Priority | Remedy                                       | Check                |
| --- | ---------- | ------------------------------ | ------------------------------------------ | ----------------------------- | ------------------------ | -------- | -------------------------------------------- | -------------------- |
| G01 | Global     | Slate, system fallback         | Lavender, brand fonts                      | All                           | Identity                 | P1       | Theme and local assets                       | Render, colors       |
| G02 | Header     | 64 px text bar                 | Strip, logo, search, bag                   | All                           | Missing tier and actions | P1       | Responsive shared header                     | All routes, keyboard |
| G03 | Discovery  | Plain intro                    | Gradient and photo                         | product-list                  | No hero                  | P1       | Banner with existing benefits                | 1280 capture         |
| G04 | Filters    | Single form row                | Chips, rail, toolbar                       | product-list                  | No hierarchy             | P1       | One applied state across controls            | URL, mobile          |
| G05 | Cards      | Large edge images, sparse text | Inset square, stacked details, actions     | product-list                  | Density                  | P2       | Rebuild card and skeleton                    | 12 real items        |
| G06 | Pagination | Two bare controls              | White numbered bar                         | product-list                  | Missing emphasis         | P2       | Bounded page buttons                         | Page changes         |
| G07 | Detail     | Small thumbnails, plain price  | Breadcrumb, reel, price block, description | product-detail                | Hierarchy                | P1       | Equal split and lower section                | Gallery, stock       |
| G08 | Quantity   | Disconnected buttons           | Grouped stepper                            | product-detail, cart-checkout | Spacing                  | P2       | Shared control                               | Limits, keyboard     |
| G09 | Cart       | Tall lines, stacked code       | Compact rows, inline code                  | cart-checkout                 | Proportions              | P1       | 8/4 panels and row reflow                    | Totals and edits     |
| G10 | Checkout   | 3/2 split, text step           | Progress strip, tinted fields              | cart-checkout                 | Missing progress         | P1       | Shared stages, paired fields                 | Shipping and review  |
| G11 | Receipt    | Narrow center stack            | Banner, metadata, separate totals          | order-confirmation            | Composition              | P1       | Validated 8/4 receipt                        | Confirm and reload   |
| G12 | Feedback   | Mixed slate styles             | Semantic surfaces                          | All                           | Inconsistent states      | P2       | Shared colors and icons                      | Error, retry, empty  |
| G13 | Browser    | Generic title, no icon link    | Brand                                      | All                           | Identification           | P3       | Route titles, favicon                        | Preview response     |
| G14 | Scope      | Accepted demo                  | Static scenarios                           | All                           | Unsupported actions      | INFO     | Omit fake features, retain footer and routes | §17                  |

## 5. Refactoring architecture

- Retained MainLayout, Container, responsive Header and Footer. The container already had the required 1280 px cap and responsive gutters. Shell changes cover positioning, status announcements, route titles, navigation and scroll targets.
- Refined the existing UI primitives. New QuantitySelector delegates a signed adjustment to the calling page. Product detail still normalizes against remaining stock. Cart still dispatches relative updates. ItemThumbnail shares image error handling across cart, review and confirmation. PurchaseProgress separates the shopping stages from checkout's two form steps.
- The listing keeps its query hook, abort signal, draft timeout and URL normalizer. CatalogHero and Pagination isolate the larger presentation blocks. The header submits through the same serializer. ProductCard uses the existing context when mounted in the store and remains renderable without a provider. A cached product cannot overwrite newer cart price/stock when using Add.
- CheckoutSteps stays lazy. OrderItems renders snapshot lines independently of placement. Cart and checkout consume calculatePricing or orderSummary as before. All four monetary displays use PriceBreakdown. No formula moved into a component.
- No edits to reducers, storage, API, query settings, hooks, schemas, routes, types, services or environment. The only build change groups React, React DOM and scheduler into a separately cacheable asset (§12).

## 6. Design system changes

Tailwind 4's CSS theme in [index.css](../src/index.css) now defines brand, semantic and surface colors, type stacks and card elevation. Shared panel, summary, grid, field, action and link classes cover repeated structures. A compact stepper groups the live quantity output with the existing named controls. Rounded native inputs use focus and invalid styles. Buttons retain native disabled and busy semantics. Selected states use aria-pressed, aria-current or checked radios. Skeletons follow the card and gallery shapes. Alerts and empty states include decorative icons. Reduced motion and forced-color styles remain available.

All four prototypes referenced Google Fonts, Material Symbols, Tailwind's CDN and Google-hosted imagery. They rendered locally in Chrome with a #faf8ff canvas and document heights of 1815, 1957, 2013 and 2211 px in listing, detail, combined checkout and receipt order. For the app, the 512 × 279 decorative [workspace photograph](../src/assets/workspace.jpg) comes from the exact product-list.html hero src. It is independent of the product gallery. [Local variable Latin fonts](../public/fonts/) are Inter and Plus Jakarta Sans from the corresponding Fontsource Variable 6.0.1 packages, each with its own SIL OFL license. Other glyphs use the system stack. Existing Lucide supplies icons. Tailwind compiles locally. No new runtime CDN, package or font request to a third party.

## 7. Shared layout changes

The app uses the two-tier strip and navigation, an original NovaStore mark and matching SVG favicon, functional catalog search, unit count on the bag, mobile menu with Escape and a compact footer. The strip gives temporary cart feedback instead of covering order totals. Sticky positioning engages at 42 rem viewport height, with room for focused content below the header. Shorter screens use a scrolling header and a temporary top notice. The catalog toolbar remains available on phones. The favicon was previously unlinked. An original 404 was not independently reproduced. The explicit SVG request now returns HTTP 200.

## 8. Page-by-page implementation

| View         | Changes                                                                                                                                                                                                 | Preserved behavior                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Listing      | Two-column hero, real coupon, scrollable category chips, category rail, toolbar, result count, responsive cards, rating and review count where available, stock, Add and Details, numbered pages        | 400 ms debounce, immediate submit, URL and history, single-category filter, price sort, 12-item pages and cached feedback |
| Detail       | Filter-preserving breadcrumb, square main image, selected thumbnails, real brand/SKU when available, rating, price and stock surface, quantity, actions, supplied policy metadata, description and tags | Strict IDs, image fallback, remaining quantity, reducer-driven Add, explicit cart navigation                              |
| Cart         | Stage strip, compact editable rows, line and unit amounts, accessible icon removal, inline coupon, separated total, checkout and continue actions                                                       | Persistence, storage recovery, disabled unavailable lines, stock limits, existing discount handling                       |
| Shipping     | Stage and step indicators, name/phone pair, full-width email and address, required labels and errors, review and back actions                                                                           | React Hook Form, Zod, initial product verification, retry and empty/recovered guards                                      |
| Review       | Four labeled tiles, item summary, amounts, edit and loading confirmation                                                                                                                                | Mandatory re-review after changes, explicit confirmation and duplicate guard                                              |
| Confirmation | Status banner, historic clearing notice, actual UUID, local time, units, currency, product rows and separate receipt summary                                                                            | Strict state and ID validation, reload with retained state, unavailable recovery and no persistent history                |
| Other states | 404, invalid product, empty, loading, retry, background refresh, alert, disabled and invalid treatments                                                                                                 | Existing messages, accessible labels and retry behavior                                                                   |

## 9. Responsive verification

Isolated headless Chrome 159.0.8154.113 against Vite production preview. Each row covers **all six views**. The linked contact sheets show listing, detail and cart on top, then shipping, review and confirmation. Sheets scale desktop captures and crop long pages vertically for inspection. Full reference-width evidence follows in §11. The [earlier baseline](design/verification/baseline.webp) uses the same view order.

| Evidence                                                   | Listing columns   | Detail                          | Cart, shipping, review and receipt          | Document width  |
| ---------------------------------------------------------- | ----------------- | ------------------------------- | ------------------------------------------- | --------------- |
| [320 × 850](design/verification/views-320.webp)            | 1 × 288           | Stacked, four thumbnails across | Stacked, 288 px panels and reflowed amounts | 320 on all six  |
| [375 × 850](design/verification/views-375.webp)            | 1 × 343           | Stacked                         | Stacked, 343 px panels                      | 375 on all six  |
| [768 × 850](design/verification/views-768.webp)            | 3 × 229           | Stacked                         | 720 px panels, paired fields                | 768 on all six  |
| [1024 × 850](design/verification/views-1024.webp)          | 3 × 227 plus rail | Equal columns                   | 632 / 304 px                                | 1024 on all six |
| [1440 × 850](design/verification/views-1440.webp)          | 4 × 215 plus rail | Equal columns                   | 803 / 389 px                                | 1440 on all six |
| [1280, original heights](#11-visual-fidelity-verification) | 4 × 215 plus rail | Equal columns                   | 803 / 389 px                                | 1280 on all six |

Zero unintended document overflow across 36 renders. Checked actual scrollWidth, panel widths, grid tracks, images, headers, navigation, captions, buttons, forms, totals and footers. The chip strip scrolls internally. The lower detail background deliberately occupies the 16/24/32 px outer gutter on each side. It stays inside the viewport. A 320 px stress case used a broken image, a 144-character unbroken title and $1,234,567.89. [The final row](design/verification/states.webp) retains the quantity and price with a bounded label.

## 10. Accessibility verification

- Ran axe-core 4.14.1 on all 36 successful Chrome renders using wcag2a, wcag2aa, wcag21aa, wcag22aa and best-practice tags. Zero reported violations. This excludes rules requiring manual interpretation. Checked page headings, landmarks, form labels, link and button names, image alternatives, live announcements and selected states against source and browser behavior.
- In Chrome and Edge, Tab revealed the skip link with a 3 px blue focus outline and Enter moved focus to main. Keyboard activation, mobile menu Tab, Escape and focus return worked. Checked thumbnail selection, form focus and return-to-catalog positioning. Integration tests verify review, edit and receipt focus, aria-busy, disabled controls and image fallback names.
- [Submitting four blank fields](design/verification/validation.webp) focused full name and exposed four invalid controls, each with a label, aria-invalid and a matching error through aria-describedby. Invalid field border and fill measured #ba1a1a and #fef2f2.
- Calculated sRGB relative-luminance contrast ratios for ink/canvas 16.29:1, muted/tint 8.48:1, white/primary 7.51:1, white/bright 5.17:1, success/white 6.47:1, danger/error tint 5.91:1 and rating/tint 4.68:1. These are selected text pairs. Automated scans do not certify every gradient, state or assistive technology.
- A separate Chrome profile at 200% default page zoom recorded a 1280 px outer width, devicePixelRatio 2, 632 × 432 CSS viewport and matching 632 px document width on listing, detail, cart and shipping. Review and receipt were exercised at the narrow widths in §9. No speech output or full WCAG certification was tested.

## 11. Visual fidelity verification

After the baseline, captured the first implementation, identified layout defects (§12), corrected them, recaptured production and inspected comparisons with the original PNGs side by side. The linked results are lossless WebP encodings of actual full-page browser captures. The listing extends to 2237 px in the 1815 px viewport because it shows 12 products and the footer. Shorter workflows leave open space above the footer in the tall reference viewports. No numerical similarity claim.

| Page     | Original                                     | Viewport    | Evidence                                             | Major layout                | Components                                              | Tokens                                   | Remaining difference and reason                                            | Result               |
| -------- | -------------------------------------------- | ----------- | ---------------------------------------------------- | --------------------------- | ------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------- | -------------------- |
| Listing  | [PNG](design/screens/product-list.png)       | 1280 × 1815 | [Store](design/verification/product-list.webp)       | Hero, rail, four across     | Chips, media, metadata, toolbar, page bar               | Gradient, tint, blue, 16 px cards        | Real smartphone set, extra row, no simulation bar or speculative filters   | ACCEPTABLE DEVIATION |
| Detail   | [PNG](design/screens/product-detail.png)     | 1280 × 1957 | [Store](design/verification/product-detail.webp)     | 6/6 with lower description  | Four thumbnails, rating, price block, quantity, actions | Square art, tint and large primary price | Shorter live copy and policy tiles, no fabricated variants or specs        | ACCEPTABLE DEVIATION |
| Cart     | [PNG](design/screens/cart-checkout.png)      | 1280 × 2013 | [Store](design/verification/cart.webp)               | Progress, 8/4 grid          | 80 px media, stepper, code and totals                   | White panels, hairlines, blue CTA        | Two actual items and first stage, form on separate route                   | ACCEPTABLE DEVIATION |
| Shipping | [PNG](design/screens/cart-checkout.png)      | 1280 × 2013 | [Store](design/verification/checkout.webp)           | Same grid and second stage  | Paired fields, item summary, inline action              | 48 px tinted inputs, 24 px panel padding | Four required fields only, no payment or carrier choices                   | ACCEPTABLE DEVIATION |
| Review   | [PNG](design/screens/cart-checkout.png)      | 1280 × 2013 | [Store](design/verification/review.webp)             | Same grid                   | Read-only shipping tiles and confirmation               | Same tinted fields and amount hierarchy  | No standalone prototype, adapted to mandatory review                       | ACCEPTABLE DEVIATION |
| Receipt  | [PNG](design/screens/order-confirmation.png) | 1280 × 2211 | [Store](design/verification/order-confirmation.webp) | Banner, feedback, 8/4 split | Check, metadata, line items and totals                  | Mint, soft panels, blue accents          | Validated receipt only, no customer retention, tracking or recommendations | ACCEPTABLE DEVIATION |

Reproduction used the preview in §13. Start at /products?category=smartphones, open the first product (iPhone 5s during capture), add one, add one product from /products/1 and open the cart. Apply JUNIOR10 and use synthetic shipping values. Wait for checks and images, review, confirm, and retain history state. This receipt showed $209.98 merchandise, −$20.00 discount, $0.00 shipping and $189.98 total. The clock, UUID, images and catalog can change. Playwright Core 1.66.1, axe and Sharp 0.35.6 were temporary external QA tools. No browser harness, profile or raw capture cache is part of the change.

## 12. Technical audit and remediation

A separate self-audit followed the first render pass. It covered component boundaries and reuse, token and style duplication, React lifecycle and keys, types, accessible semantics, layout, loading and error behavior, pricing, cart reconciliation, checkout, receipt privacy, network behavior, asset provenance, package changes, output size and regression strength. Compared final screenshots and reviewed the source diff against the baseline. This was a separate pass by the implementer, without an external sign-off.

| ID        | Severity | Affected files                        | Finding and evidence                                                                                          | Cause                                                          | Recommendation                                  | Resolution                                                                  | Regression evidence                                                                                                | Status |
| --------- | -------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------ |
| UI-TA-001 | High     | CartPage.tsx                          | [First desktop cart](design/verification/cart-correction.webp) was one narrow column despite no page overflow | Missing grid span                                              | Check panel geometry independently              | Assigned eight columns                                                      | §9 measured 632/304 and 803/389                                                                                    | Fixed  |
| UI-TA-002 | High     | MainLayout.tsx, Header.tsx, index.css | Early 320 px coupon notice covered Review order, unavailable notice covered totals                            | Fixed bottom toast shared all routes                           | Reserve feedback space                          | Live status uses top strip, with a short-screen fallback                    | [Validation](design/verification/validation.webp), [stock states](design/verification/recovery.webp) and card test | Fixed  |
| UI-TA-003 | Medium   | ProductListPage.tsx, MainLayout.tsx   | Page 2 opened with catalog top at −313 px                                                                     | Focusing an already intersecting tall section did not align it | Scroll the target explicitly                    | Focus plus scrollIntoView and header clearance                              | Chrome and Edge measured y=128 on pagination and header search                                                     | Fixed  |
| UI-TA-004 | Medium   | MainLayout.tsx, index.html            | Two title elements in first browser audit                                                                     | Static and React titles coexisted                              | Maintain a single document title                | Route match updates existing title                                          | One title in both browsers and six expected view titles                                                            | Fixed  |
| UI-TA-005 | Medium   | CartPage.tsx                          | 144-character title wrapped nearly vertically beside a seven-digit price                                      | Shared mobile track tied name width to price                   | Decouple row widths                             | Separate mobile flex row and bounded linked title with full accessible text | [320 px stress](design/verification/states.webp)                                                                   | Fixed  |
| UI-TA-006 | Medium   | vite.config.ts                        | First build warned about a 510.23 kB main chunk                                                               | UI imports shared a single entry with React                    | Group stable runtime separately                 | Explicit React runtime output group with unchanged warning limit            | Warning-free production build and both preview journeys                                                            | Fixed  |
| UI-TA-007 | Low      | ErrorState.tsx, ProductDetailPage.tsx | Initial detail fetch failure would start at h2                                                                | Generic feedback assumed a preceding h1                        | Allow the page heading level                    | ErrorState accepts h1 for this case                                         | Detail error/retry tests and source review                                                                         | Fixed  |
| UI-TA-008 | Medium   | CartPage.tsx, Pagination.tsx          | Intermediate build failed on JSX syntax and possible undefined page predecessor                               | Unpaired grouping and unchecked index                          | Correct the expression and bound the first item | Fixed grouping and supplied fallback                                        | Typecheck, first/last-page tests and build                                                                         | Fixed  |

The final production entry is 291.64 kB (92.19 kB gzip), React runtime 218.22 (68.14), loader 0.77 (0.44), lazy checkout 47.87 (17.24), CSS 62.15 (11.04). Baseline entry was 493.54 (154.07), lazy checkout 47.65 (17.15) and CSS 48.37 (9.11). Initial JavaScript increased by about 6.7 kB gzip across chunks. The split improves cache separation. The photo adds 32.4 kB, both fonts together 76,788 bytes. Product media still uses live URLs. No benchmark or speedup claim.

## 13. Automated tests and quality gates

Commands from the repository root on Windows. Each gate's own exit code was recorded. Before and after suites had 23 passing files, zero failed tests and zero skipped tests.

| Command                                                                        | Baseline                    | Final                       |
| ------------------------------------------------------------------------------ | --------------------------- | --------------------------- |
| `pnpm.cmd run typecheck`                                                       | 0                           | 0                           |
| `pnpm.cmd run lint`                                                            | 0                           | 0                           |
| `pnpm.cmd run format:check`                                                    | 0                           | 0                           |
| `pnpm.cmd run test`                                                            | 0, 429/429                  | 0, 435/435                  |
| `pnpm.cmd run build`                                                           | 0                           | 0                           |
| `pnpm.cmd audit`                                                               | 0, no known vulnerabilities | 0, no known vulnerabilities |
| `git diff --check`                                                             | 0                           | 0                           |
| `git diff --cached --check`                                                    | 0, empty index diff         | 0, empty index diff         |
| **Additional** `node --experimental-strip-types ./scripts/verify-live-api.mjs` | 0, 13/13 required           | 0, 13/13 required           |

Six tests added, zero prior tests changed or removed. [phase-3-ui](../tests/integration/phase-3-ui.test.tsx) adds card stock, badge and feedback checks plus Escape and focus return. [product-listing](../tests/integration/product-listing.test.tsx) adds selection synchronization and last-page navigation with retained sort. [routing](../tests/integration/routing.test.tsx) adds header search and page reset. [checkout](../tests/integration/checkout.test.tsx) adds receipt metadata, privacy, price and fallback assertions. Previously passing tests still cover cached refetch, racing queries, guards, invalid IDs, reducer limits, damaged storage, checks before submission, rejection of inconsistent snapshots and recovery.

Live verifier passed API-01–07, API-09 and API-10 with both cross-page checks, API-11 and NEGATIVE-404. Optional API-08 remains UNSUPPORTED in both runs. The provider returned 23 search candidates versus 16 independently filtered smartphones. The existing hybrid strategy remains necessary. Audit and live checks used network access.

Production was served with `pnpm.cmd run preview --host 127.0.0.1 --port 48179 --strictPort`. This is a long-running server, verified by successful browser requests, with no normal command completion code during the checks. Outside the repository the temporary Node runners were invoked as `node refs.cjs`, `node capture.cjs before`, `node capture.cjs first`, `node capture.cjs final`, `node flow.cjs`, `node flow.cjs msedge`, `node recovery.cjs`, `node zoom.cjs` and `node evidence.cjs` using their absolute temporary paths. All completed successfully (0). They are session evidence tools, not installed project scripts. The reproducible routes, dimensions and interactions are given in §§9–11 and 14. The primary application and comparison journeys used unmodified live responses.

## 14. Functional regression verification

Chrome 159.0.8154.113 and Edge 159.0.4402.78 completed the following production journey at 1280 × 850 with mobile navigation also exercised at 320 px. No uncaught page errors were recorded.

| Steps              | Actions and observations                                                                                                                                                                                                                    | Result |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 1–5                | Root redirected to products. Entered phone, selected smartphones, sorted descending, clicked Next and verified `?q=phone&category=smartphones&sortBy=price&order=desc&page=2`. Back and Forward restored the pages.                         | PASS   |
| 6–8                | Opened Vivo S1, /products/134. Back to products preserved every parameter. Reopened, checked the gallery, increased to two, added and observed two units on the bag.                                                                        | PASS   |
| 9–11               | Opened cart, increased to three and reloaded. One restored line of three at $249.99 produced $749.97.                                                                                                                                       | PASS   |
| 12–15              | Free shipping, rejected lowercase junior10, accepted padded JUNIOR10, capped discount at $20.00 and displayed $729.97.                                                                                                                      | PASS   |
| 16–18              | Entered checkout, attempted blank submission, verified four linked errors, filled synthetic details and opened review.                                                                                                                      | PASS   |
| 19–20              | Checked the details, edited, verified preserved form values, reviewed again and double-clicked Confirm. One verification request for the one line, one receipt.                                                                             | PASS   |
| 21–23              | $729.97 agreed across cart, shipping, review and receipt. Verified URL UUID, no customer email on receipt, empty saved items and reload from history. Continued to products.                                                                | PASS   |
| Additional pricing | Added the $9.99 first product from its card. Observed $5.00 shipping and $14.99 total. Code gave −$1.00 and $13.99. Removed the line. Cent boundaries, half-up rounding, pre-discount eligibility and cap also remain covered in the suite. | PASS   |
| Direct routes      | Empty checkout, copied receipt URL without state, /products/0001, remote 404 /products/999999999 and unknown path recovered as intended. Header search for laptop reached the catalog.                                                      | PASS   |

**Controlled Chrome checks.** The recovery run started from a disposable storage context. Damaged JSON raised the replacement prompt and explicit replacement saved an empty cart. Delaying and intercepting a listing request with HTTP 400 showed a skeleton, alert and working retry to live data. A no-result query and reset recovered the catalog. A checkout response reduced two units to one and changed the price to $12.01. Shipping returned with details retained, a mandatory new review and a $17.01 total. The next check returned zero stock, blocked confirmation and disabled checkout on the retained line. A subsequent successful retry restored availability. A blocked image and long title also exercised cart fallback. These controlled cases did not change application code or provider data. See [recovery](design/verification/recovery.webp) and [states](design/verification/states.webp).

## 15. Acceptance criteria

PASS here means the requested criterion was met within the accepted application scope. The separate visual judgments in §11 identify every intentional deviation. Neither table grants official acceptance.

| ID       | Criterion                                                            | Result | Evidence                                                           |
| -------- | -------------------------------------------------------------------- | ------ | ------------------------------------------------------------------ |
| UI-AC-01 | All four Stitch HTML prototypes inspected.                           | PASS   | §3 and §6, four local HTML renders and measured heights            |
| UI-AC-02 | All four Stitch screenshots inspected.                               | PASS   | §11, four original PNGs directly compared                          |
| UI-AC-03 | Existing Design System inspected where available.                    | PASS   | §3, YAML and prose conflicts resolved                              |
| UI-AC-04 | Visual Gap Analysis completed.                                       | PASS   | §4, G01–G14                                                        |
| UI-AC-05 | Design decisions and intentional deviations documented.              | PASS   | §§3, 17, source precedence and adaptations                         |
| UI-AC-06 | Brand colors aligned with Stitch.                                    | PASS   | §6, implemented theme and strip                                    |
| UI-AC-07 | Typography aligned with Stitch.                                      | PASS   | §§3, 6, loaded Inter and Plus Jakarta Sans in both browsers        |
| UI-AC-08 | Spacing and container systems aligned.                               | PASS   | §9 grid and panel measurements                                     |
| UI-AC-09 | Borders, radii, and shadows consistent.                              | PASS   | §6 shared surface classes, §11 captures                            |
| UI-AC-10 | Shared UI components visually consistent.                            | PASS   | §§6, 8, same actions, inputs, steppers and prices                  |
| UI-AC-11 | Interaction states preserved and consistent.                         | PASS   | §10 keyboard and invalid fields, §14 retry and selected states     |
| UI-AC-12 | Header and navigation aligned.                                       | PASS   | §7 and §11, two-tier header with supported destinations            |
| UI-AC-13 | Footer aligned.                                                      | PASS   | §7, shared functional footer retained where PNG is silent          |
| UI-AC-14 | Product Listing layout aligned.                                      | PASS   | §11, hero, chip and rail comparison                                |
| UI-AC-15 | Product Card appearance aligned.                                     | PASS   | §11, four inset square cards across on desktop                     |
| UI-AC-16 | Search, filters, sorting, and pagination visually aligned.           | PASS   | §§9, 11 and 14, toolbar, selection and page bar                    |
| UI-AC-17 | Product Detail layout aligned.                                       | PASS   | §11, equal columns and lower description                           |
| UI-AC-18 | Product gallery aligned.                                             | PASS   | §11 detail image and selection tests in ProductDetailPage.test.tsx |
| UI-AC-19 | Product information and actions aligned.                             | PASS   | §8, stock, price, supplied metadata and paired actions             |
| UI-AC-20 | Shopping Cart layout aligned.                                        | PASS   | §9, corrected cart geometry and §11                                |
| UI-AC-21 | Cart items and quantity controls aligned.                            | PASS   | §12, cart comparison and stress case                               |
| UI-AC-22 | Coupon and pricing summary aligned.                                  | PASS   | §11 cart, §14 both shipping regimes                                |
| UI-AC-23 | Checkout form aligned.                                               | PASS   | §11 shipping and §10 blank submission                              |
| UI-AC-24 | Order Review visually consistent.                                    | PASS   | §11 review and §14 edit loop                                       |
| UI-AC-25 | Order Confirmation aligned.                                          | PASS   | §11 receipt and §17 snapshot limits                                |
| UI-AC-26 | Loading, empty, error, and not-found states visually consistent.     | PASS   | §14 recovery and states, §8 404                                    |
| UI-AC-27 | Responsive verification completed at 320px.                          | PASS   | §9, six renders, 288 px panels                                     |
| UI-AC-28 | Responsive verification completed at 375px.                          | PASS   | §9, six renders, 343 px panels                                     |
| UI-AC-29 | Responsive verification completed at 768px.                          | PASS   | §9, six renders, three catalog columns                             |
| UI-AC-30 | Responsive verification completed at 1024px.                         | PASS   | §9, six renders, 632/304 split                                     |
| UI-AC-31 | Responsive verification completed at 1440px.                         | PASS   | §9, six renders, capped container                                  |
| UI-AC-32 | No unintended horizontal overflow.                                   | PASS   | §9, document widths equal all 36 viewport widths                   |
| UI-AC-33 | Keyboard navigation and focus preserved.                             | PASS   | §10, skip, Escape, field and heading focus                         |
| UI-AC-34 | Semantic HTML and accessible names preserved.                        | PASS   | §10 scans and role-based integration coverage                      |
| UI-AC-35 | Form accessibility and contrast verified.                            | PASS   | §10, four associations and measured color pairs                    |
| UI-AC-36 | Product Listing screenshot comparison completed.                     | PASS   | §11 listing PNG and store capture                                  |
| UI-AC-37 | Product Detail screenshot comparison completed.                      | PASS   | §11 detail PNG and store capture                                   |
| UI-AC-38 | Cart and Checkout screenshot comparisons completed.                  | PASS   | §11 three comparisons against combined PNG                         |
| UI-AC-39 | Order Confirmation screenshot comparison completed.                  | PASS   | §11 receipt comparison                                             |
| UI-AC-40 | All major visual discrepancies resolved.                             | PASS   | §§11–12, recaptures after geometry and notice fixes                |
| UI-AC-41 | Remaining intentional deviations documented.                         | PASS   | §17 scope and data limitations                                     |
| UI-AC-42 | Search, filter, sort, pagination, and URL synchronization preserved. | PASS   | §14 steps 1–5 and two new listing tests                            |
| UI-AC-43 | Product Detail and Add to Cart preserved.                            | PASS   | §14 steps 6–8 and stock-aware card test                            |
| UI-AC-44 | Cart state and LocalStorage persistence preserved.                   | PASS   | §14 restore, removal and controlled replacement                    |
| UI-AC-45 | Shipping, discount, and pricing rules preserved.                     | PASS   | §14 totals, cent and threshold tests                               |
| UI-AC-46 | Checkout validation and order review preserved.                      | PASS   | §14 steps 16–20 and checkout.test.tsx                              |
| UI-AC-47 | Stock and price reconciliation preserved.                            | PASS   | §14 controlled clamp, changed price, block and retry               |
| UI-AC-48 | Order Confirmation and cart clearing preserved.                      | PASS   | §14 steps 21–23 and validated remount                              |
| UI-AC-49 | Complete purchasing flow verified.                                   | PASS   | §14 both live browser runs                                         |
| UI-AC-50 | Complete automated test suite passes.                                | PASS   | §13, 435 passed                                                    |
| UI-AC-51 | Existing meaningful test coverage preserved.                         | PASS   | §13, six additions with no prior assertion removed                 |
| UI-AC-52 | All required quality gates pass.                                     | PASS   | §13, eight zero exits                                              |
| UI-AC-53 | All required live API checks pass.                                   | PASS   | §13, 13 required checks passed                                     |
| UI-AC-54 | Production build and preview verified.                               | PASS   | §§11–14, build and preview interactions                            |
| UI-AC-55 | No unnecessary dependencies introduced.                              | PASS   | §§6, 19, package and lockfile unchanged                            |
| UI-AC-56 | No unrelated business logic or architectural changes.                | PASS   | §5 unchanged domain files and §12 build grouping only              |
| UI-AC-57 | Independent Technical Audit completed.                               | PASS   | §12 separate self-audit                                            |
| UI-AC-58 | Mandatory audit findings resolved.                                   | PASS   | §12 eight closed findings                                          |
| UI-AC-59 | Final documentation completed.                                       | PASS   | §§1–20 and evidence links                                          |
| UI-AC-60 | Final Git review and user acceptance handoff completed.              | PASS   | §§19–20, read-only Git checks and recommendations                  |

## 16. Definition of Done

| ID        | Criterion                                               | Result | Evidence                                  |
| --------- | ------------------------------------------------------- | ------ | ----------------------------------------- |
| UI-DOD-01 | Baseline verified.                                      | PASS   | §2 and §13 initial checkout and gates     |
| UI-DOD-02 | Stitch design sources analyzed.                         | PASS   | §3 and §6 four pairs and guide            |
| UI-DOD-03 | Visual Gap Analysis completed.                          | PASS   | §4 gap matrix                             |
| UI-DOD-04 | Design System refactored.                               | PASS   | §6 theme, type, assets and controls       |
| UI-DOD-05 | Shared layout refactored.                               | PASS   | §7 navigation, header and footer          |
| UI-DOD-06 | Product Listing refactored.                             | PASS   | §8 and §11 listing                        |
| UI-DOD-07 | Product Detail refactored.                              | PASS   | §8 and §11 detail                         |
| UI-DOD-08 | Shopping Cart refactored.                               | PASS   | §9 geometry and §11 cart                  |
| UI-DOD-09 | Checkout and Order Review refactored.                   | PASS   | §11 shipping and review, §14 edit loop    |
| UI-DOD-10 | Order Confirmation refactored.                          | PASS   | §11 receipt and §14 recovery              |
| UI-DOD-11 | Shared UI states visually consistent.                   | PASS   | §§6, 8 and 14 feedback states             |
| UI-DOD-12 | Responsive verification completed.                      | PASS   | §9 six widths including reference         |
| UI-DOD-13 | Accessibility verification completed.                   | PASS   | §10 scans, keyboard, zoom and limitations |
| UI-DOD-14 | Visual comparison evidence captured and reviewed.       | PASS   | §11 paired links and contact sheets       |
| UI-DOD-15 | Major visual discrepancies resolved.                    | PASS   | §12 findings verified after corrections   |
| UI-DOD-16 | Functional regression testing completed.                | PASS   | §14 live and controlled cases             |
| UI-DOD-17 | Automated tests and quality gates pass.                 | PASS   | §13 eight gates including 435 tests       |
| UI-DOD-18 | Required live API verification passes.                  | PASS   | §13 required live verifier                |
| UI-DOD-19 | Independent audit completed with no mandatory blockers. | PASS   | §12 audit closed with no mandatory defect |
| UI-DOD-20 | Documentation and acceptance handoff completed.         | PASS   | §§19–20 user decision pending             |

## 17. Intentional design deviations

- Retained English and two-decimal USD pricing. The guide's Vietnamese examples and prototype campaigns are illustrative. The real shipping threshold and existing JUNIOR10 coupon replace unsupported claims. No wishlist, profiles, avatar, promotions page, delivery guarantees, demo toggles or fake control destinations.
- The source hero image is decorative. Listing, detail, cart and receipt images use the actual product URLs. Square object-contain media avoids cropping. Brand, review count, SKU and policy metadata appear only where supplied. No invented discounts, variants, fake specifications, preorders, unimplemented view toggles or additional product filters.
- Retained single-category filtering and 12-item pages. Desktop radio controls and shortcuts reflect that selection. The number of results and the extra row vary with live data. Small screens prioritize text and the catalog over the decorative photograph. Mobile keeps the bag visible and replaces the rail with a native category selector.
- The combined mockup is split across existing cart, shipping and review screens. No payment, shipping-method selector, order tracking, PDF, recommendation or history feature. The detail actions use Add to Cart and View cart instead of a checkout bypass.
- Shipping and customer details are shown during review only. The accepted strict order schema deliberately excludes them. Adding these fields to history or storage would violate existing privacy checks. Confirmation uses only validated metadata, real lines and actual amounts.
- The references contain no footer. The existing footer destinations remain. The header uses a real brand mark, a submit affordance instead of a nonfunctional shortcut and locally loaded type. The short-screen header scrolls with the page so zoomed content has room.

## 18. Remaining issues and limitations

No open mandatory issue identified. API-08 remains optional and unsupported. Firefox, WebKit, physical touch devices and screen-reader speech were not exercised. Chrome and Edge share an engine. Dynamic product data, external image availability, time and UUIDs vary. The header notice is temporary and visually limited to two lines, with complete text in the status element. Tall reference captures intentionally show extra space on routes with less content. Build weight increased as quantified in §12. No original acceptance exception is rescinded.

## 19. Git review

Branch and HEAD match §2. Local develop also pointed to b0b3fe3 at inspection. The worktree contains the intended uncommitted changes. The index diff is empty. No branch, release, tag, version, dependency manifest, lockfile, original design or historical report was changed. Read-only review used git status, diff, diff --stat, diff --check, diff --cached --check, ls-files, rev-parse and for-each-ref. The staged whitespace check is vacuous. Ordinary diff checks exclude untracked files, so new text was also checked separately.

| Area                | Changed files                                                                                                  |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| Shell               | index.html, public/favicon.svg, src/index.css, MainLayout, Header, Footer                                      |
| Shared UI           | Badge, Button, EmptyState, ErrorState, Input, LoadingState, Select, Skeleton, Spinner and new QuantitySelector |
| Store               | All six page modules, ProductCard, ProductCardSkeleton, ProductGrid, new CatalogHero and Pagination            |
| Purchase components | CheckoutSteps, ShippingFields, OrderSummary, PriceBreakdown, new ItemThumbnail and PurchaseProgress            |
| Assets and build    | workspace.jpg, two fonts and two licenses, vite.config.ts output group                                         |
| Coverage            | checkout, phase-3-ui, product-listing and routing integration tests                                            |
| Documentation       | README link, this report, 16 WebP evidence files under docs/design/verification                                |

## 20. User acceptance handoff

Review the [listing](design/verification/product-list.webp), [detail](design/verification/product-detail.webp), [cart](design/verification/cart.webp), [shipping](design/verification/checkout.webp), [review](design/verification/review.webp) and [receipt](design/verification/order-confirmation.webp) next to the [source images](design/screens/). The [320 px sheet](design/verification/views-320.webp) shows the most constrained layout. To inspect locally, run the build and preview commands in §13, open [the catalog](http://127.0.0.1:48179/products) and use synthetic shipping data.

After approval, suggested commit message is `refactor(ui): align NovaStore shopping flow with Stitch`. If separating evidence, use `docs: record Phase 9.1 visual and regression verification`. Review the new files with the tracked diff, stage only the intended changes, check the staged diff and commit on refactor/stitch-ui-alignment. Merge the reviewed branch into develop using the repository's merge convention and rerun §13 and the purchase smoke test on the merged result. Keep main, versioning and release decisions separate. All Git closure operations and official acceptance remain with the user.
