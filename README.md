# Mini E-Commerce · NovaStore

A frontend-only store for the [original assignment](docs/project-requirements.md). Browse DummyJSON products, manage a cart, validate shipping information and review a simulated order. No payment, account, backend, inventory reservation or external order submission is involved. Use synthetic shipping details.

## Run locally

Use Node.js and pnpm. Phase 9 used Node 26.13.1 and pnpm 12.23.0 on Windows. From the repository root, copy the example only if you need a local environment file.

```powershell
pnpm.cmd install --frozen-lockfile
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
pnpm.cmd run dev
```

Use `pnpm` instead of `pnpm.cmd` on other platforms. Set `VITE_API_BASE_URL=https://dummyjson.com` before dev or build. The application requires this public value. Keep secrets out of Vite variables. Open the URL Vite prints, normally [localhost:5173](http://localhost:5173). Use localhost or HTTPS for order UUID generation. Production hosting needs SPA fallback to `index.html`.

## Shopping flow

- **Discover** at `/products`. The root redirects here. Search by keyword, choose a category, sort by price or reset filters. Search waits 400 ms or submits immediately. The URL retains applied state, e.g. `/products?q=phone&category=smartphones&sortBy=price&order=desc&page=2`. Pages contain up to 12 products.
- **Inspect** at `/products/:id`. Select a thumbnail and a quantity within remaining stock. One cart line represents each product. The badge counts units.
- **Edit** at `/cart`. Adjust quantities, remove items or apply and remove the optional code `JUNIOR10`. The code is trimmed and case-sensitive. It stays in memory through checkout and resets when the cart empties or the page reloads.
- **Review** at `/checkout`. Enter a name, email, phone with 7–15 digits and shipping address. Edit before confirmation. Fresh product checks run on entry and confirmation. A price, quantity, title or image change requires review again. Missing or unavailable products block purchase and remain removable.
- **Confirm** at `/order-confirmation/:orderId`. A validated local order snapshot precedes cart clearing. Reload works while matching browser history state survives. A copied URL without state safely reports unavailable details. Unknown routes link back to products.

### Pricing

USD unit prices round to cents before multiplying by quantity. Shipping is $5.00 below a $100.00 merchandise subtotal and $0.00 from $100.00. JUNIOR10 takes 10% of merchandise only, rounded once to the nearest cent with half cents up, capped at $20.00. **Total = subtotal − discount + shipping**. For example, two $2.35 items with the code cost $4.70 − $0.47 + $5.00 = $9.23. The original §3 rules supersede the historical Phase 8 subtotal-only behavior.

## Architecture and API

React 19, TypeScript, Vite, Tailwind CSS, React Router and Lucide implement [NovaStore Blue](docs/design/DESIGN.md). The exported [screens](docs/design/screens/) and [prototypes](docs/design/prototypes/) are visual references. The assignment governs behavior.

| Location                                       | Responsibility                                                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `src/routes`, `layouts`, `pages`, `components` | Navigation, shared controls, status feedback, product UI and lazy checkout steps                           |
| `src/constants`, `hooks`, `services`           | Query keys and TanStack Query, Axios GET requests with cancellation, errors and runtime parsing            |
| `src/schemas`, `types`, `utils`                | Zod contracts and inferred types, URL normalization, reducer, cent calculations and snapshot creation      |
| `src/providers`                                | Query client and cart Context with useReducer. The URL owns filters. React Hook Form owns shipping fields. |
| `tests/unit`, `tests/integration`, `scripts`   | Vitest, Testing Library and jsdom with mocks, plus an independent live verifier                            |

The [Phase 2 contracts](docs/phase-02-data-layer.md) and [Postman files](docs/postman/) cover the [DummyJSON products API](https://dummyjson.com/docs/products). Reads use `/products`, `/products/:id`, `/products/search`, `/products/categories` and `/products/category/:slug`. For combined search and category, the app validates all search candidates before filtering, sorting and paging locally. The optional provider probe API-08 is unsupported. [DummyJSON carts](https://dummyjson.com/docs/carts) are reference material only.

Listings, detail and checkout share the latest known price and stock by product ID in memory. Among successful reads, the later-started request takes precedence. Removing a cart line leaves cached views protected. A price change marks other price-sorted results for refresh. Add checks current stock, and checkout still verifies each item twice.

The cart restores version 1 items from `mini-ecommerce-cart` in localStorage. Recovery protects damaged data until explicit replacement. Storage errors allow memory-only use and can leave an older saved cart. Zero stock retains a blocked, removable line. Shipping details stay in the form flow. Only a validated receipt travels in history state. There is no order history or cross-tab synchronization.

## Tests, build and preview

```powershell
pnpm.cmd run typecheck
pnpm.cmd run lint
pnpm.cmd run format:check
pnpm.cmd run test
pnpm.cmd run build
pnpm.cmd audit
git diff --check
git diff --cached --check
node --experimental-strip-types ./scripts/verify-live-api.mjs
pnpm.cmd run preview --host 127.0.0.1 --port 48179 --strictPort
```

The first eight commands are the established quality gates. `pnpm.cmd run test:watch` runs Vitest interactively. The audit and live checks require network access. Build produces `dist/`. Open [the local preview](http://127.0.0.1:48179/) and run the shopping flow above. Use a disposable profile for storage tests.

## Verification and phase records

### Phase 9.2 — ACCEPTED

**Assignment — FULLY COMPLIANT.** The user officially accepted Phase 9.2 with no new exceptions. Acceptance recorded on **2026-12-29 17:11:04 Asia/Ho_Chi_Minh (UTC+07:00)**. Mandatory requirements passed **102/102**, with 100% verified compliance and **0 mandatory blockers**.

The [Phase 9.2 report](docs/phase-09-2-assignment-compliance-remediation.md) records 448/448 tests, 8/8 quality gates, 13/13 required live API checks, 14/14 pricing scenarios, 30/30 responsive checks and 2/2 original defect scenarios. Both production and keyboard-only purchases passed. The user confirmed 26/26 acceptance criteria and 15/15 completion items.

Findings 001–003 from the [original audit](docs/assignment-compliance-audit.md) are resolved. The existing combined-filter workaround for 004 remains in use. The user accepted the documented technical and testing limitations as non-blocking. Historical exceptions remain unchanged. Documentation closure is complete. The owner will handle the Git commit, integration and any tag.

### Phase 9.1 UI record

The [Phase 9.1 UI report](docs/phase-09-1-ui-refactoring.md) documents the NovaStore Blue refresh, [production screenshots](docs/design/verification/), regression results and user review handoff. The catalog supports category shortcuts and adding one available unit from a card. The header search submits on Enter. The catalog search still applies after 400 ms.

### Historical Phase 9 acceptance

**Officially accepted on 2026-12-27 (Asia/Bangkok).** The user accepted Phase 9 and the Mini E-Commerce project for final Git closure. All 15 project acceptance criteria passed. The Phase 9 commit is tagged `v0.9.0`.

The [Phase 9 report and manual Git handoff](docs/phase-09-final-integration-verification.md) records 429 passing tests, eight passing gates, 13 required live checks, 48 integration scenarios, 23 mandatory requirement groups, five responsive widths, 50 Phase 9 acceptance criteria and 18 Phase 9 completion checks. No mandatory blockers remain. Chrome and Edge were exercised, including 200% zoom in Chrome. Firefox, WebKit and screen-reader speech remain unverified. No full WCAG claim is made.

Historical decisions remain in force. Phase 3 waived detailed contrast, zoom and assistive technology evidence and the knowledge retest. Phase 4 accepted the stock badge and traceability gap. The supplied assignment now confirms stock status suffices. Phase 5 accepted reduced responsive, accessibility and browser coverage. See the reports for their original statuses.

- [1 · Initialization](docs/phase-01-initialization.md) · [2 · Data layer](docs/phase-02-data-layer.md)
- [3 · Shared UI](docs/phase-03-layout-ui.md) · [3.5 · Design alignment](docs/phase-03-5-design-alignment.md)
- [4 · Product listing](docs/phase-04-product-listing.md) · [5 · Discovery](docs/phase-05-search-filter-sort-pagination.md)
- [6 · Product detail](docs/phase-06-product-detail.md) · [7 · Cart](docs/phase-07-shopping-cart.md) · [8 · Checkout](docs/phase-08-checkout-order-confirmation.md)
