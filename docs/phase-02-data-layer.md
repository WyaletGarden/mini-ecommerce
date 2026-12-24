# Phase 02 — API & Data Layer

## 1. Overview

Phase 2 established the typed API and server-state foundation for later product experiences. Accepted baseline: **20/20 requirements**, **60/60 acceptance criteria**, **204/204 automated tests**, **6/6 quality gates**, **6/6 user-verified live Zod validations**, **20/20 final knowledge check**, and **13/13 Definition of Done**. The live and knowledge-check results were user-provided. The 204 tests passed across 12 files.

## 2. API contract and inventory

Base URL: `https://dummyjson.com` (configured through `VITE_API_BASE_URL`). All surveyed operations use GET. `/carts/:id` is a reference for a future cart model, not a required Phase 2 implementation.

| Use               | Endpoint                           | Contract                                     |
| ----------------- | ---------------------------------- | -------------------------------------------- |
| List              | `/products?limit=12&skip=0`        | Product page and pagination metadata         |
| Detail            | `/products/:id`                    | One product                                  |
| Search            | `/products/search?q=phone`         | Matching product page                        |
| Categories        | `/products/categories`             | Category objects                             |
| Category products | `/products/category/:slug`         | Product page for a category slug             |
| Sort              | `/products?sortBy=price&order=asc` | Product page sorted by supported field/order |
| Reference only    | `/carts/:id`                       | Shape reference for later cart work          |

Collection responses have `products`, `total`, `skip`, and `limit`; an empty `products` array is valid. Pagination metadata is preserved. Product required fields are `id`, `title`, `description`, `category`, `price`, `rating`, `stock`, `thumbnail`, and `images`; optional API fields include brand, discount percentage, tags, reviews, availability, SKU, warranty, shipping, and return policy. Reviews validate rating, comment, date, reviewer name, and optional email. A category has `slug`, `name`, and `url`; requests use the configured base URL plus slug, not arbitrary API-returned URLs.

Application query parameters are optional `limit` (default 12), `skip` (default 0), `q`, `sortBy` (price), and `order` (asc/desc). Category slug is passed separately. Only parameters applicable to the chosen endpoint are sent. Product/cart/checkout/order business models beyond the API product/category contracts are deferred to later phases.

## 3. Implementation and architecture

```text
Query hooks → TanStack Query → domain service → shared Axios client → DummyJSON
                                      ↓
                               Zod validation
```

- **HTTP client:** one Axios instance uses the environment base URL, a 10-second timeout, and JSON `Accept` header. Its response interceptor normalizes errors and preserves cancellation.
- **Errors:** `ApiError` keeps a message, optional HTTP status, a classified kind, and cause when available. HTTP, network, timeout, cancellation, validation, and unknown errors remain distinguishable. Service failures are not converted to empty success data.
- **Runtime contracts:** Zod validates product, product collection/pagination, review, and category payloads before services return inferred TypeScript types. Valid empty collections remain valid.
- **Services:** product service handles list, detail, search, and category products; category service handles category listing. Parameters/IDs are normalized or validated, response shapes parsed, and optional `AbortSignal` forwarded.
- **Query identity and hooks:** centralized keys cover product lists, details, search, category products, and categories. Five hooks (`useProducts`, `useProduct`, `useSearchProducts`, `useProductsByCategory`, `useCategories`) use those keys, forward cancellation signals, and disable invalid IDs or blank search/category inputs.
- **Query client:** `staleTime` 60 seconds, `gcTime` 300 seconds, one conditional retry, and no refetch on window focus. Retry allows network/timeout/5xx once; it declines 4xx (including 404/429), validation, cancellation, unknown errors, and attempts after the limit.

## 4. Requirements and accepted verification

| Measure                          |                             Accepted result |
| -------------------------------- | ------------------------------------------: |
| Requirements                     |                                  20/20 PASS |
| Acceptance criteria              |                                  60/60 PASS |
| Automated tests                  |                      204/204 PASS, 12 files |
| Quality gates                    |                                    6/6 PASS |
| Live positive API/Zod checks     | 6/6 PASS, user-provided; zero schema issues |
| Negative missing-product request |                HTTP 404 PASS, user-provided |
| Final knowledge check            |                  20/20 PASS, user-confirmed |
| Definition of Done               |                                  13/13 PASS |

The user-provided live verifier result was recorded at `2026-12-24T09:55:44.831Z`; six positive calls returned HTTP 200 and passed JSON, Zod, and assertions, and the negative request returned 404. A separate restricted-environment attempt could not connect and did not inspect payloads; it does not replace the later successful user result. Unit/integration tests mock services and do not depend on live HTTP. The historical Phase 2.12 knowledge check (15/15) is distinct from the final 20/20 check.

The 204-test baseline covers schema acceptance/rejection, query normalization and identity, Axios/error handling, service endpoints and signals, five query hooks, retry decisions, cache isolation, and cancellation. Recorded stability runs included repeated full runs and shuffled order. Phase 2 testing documentation states coverage was not measured because no coverage provider was installed; passing tests do not imply 100% code coverage.

## 5. Limitations and future contract

- Live API evidence is a user-provided run, not an independent Codex network run. DummyJSON availability remains an external runtime dependency.
- Query hook tests cover state, parameter changes, cache reuse, and signal forwarding; per-hook retry execution and custom retry delay were not separately integration-tested. Cancellation tests do not prove cancellation of a live transport.
- The API survey’s cart endpoint is reference-only. Cart uniqueness, stock bounds, persistence/recovery, pricing, checkout, and orders are later-phase business logic.
- API response validation is a boundary contract; it does not make client business rules part of the server schema.

## 6. Final status

**Phase 2 — Accepted.** The data layer provides typed and validated product/category operations, query state, cancellation foundations, and the documented test baseline for later UI integration.
