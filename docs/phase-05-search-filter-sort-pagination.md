# Phase 5 — Search, Filter, Sort & Pagination

## 1. Overview

Phase 5 extends the product listing with API-backed search, category filtering, price sorting, and pagination. All applied listing parameters are synchronized with the URL.

| Item                | Details                                      |
| ------------------- | -------------------------------------------- |
| Route               | `/products`                                  |
| Branch              | `feat/phase-5-search-filter-sort-pagination` |
| Baseline            | `3b1a794` — Phase 4                          |
| Implementation      | COMPLETE                                     |
| Official acceptance | ACCEPTED WITH EXCEPTIONS                     |
| Git closure         | PENDING                                      |
| Phase 6             | READY AFTER GIT CLOSURE                      |

### Objectives

- Implement keyword search with a 400 ms debounce.
- Support category filtering and price sorting.
- Implement pagination with 12 products per page.
- Synchronize listing state with URL parameters.
- Support combined search, filter, sort, and pagination.
- Preserve existing Data Layer, UI components, and Phase 4 behavior.

No dependencies, lockfile, routes, global stores, or ProductCard behavior were changed.

## 2. Implementation

### 2.1. Architecture

The implementation reuses the existing Axios client, Zod schemas, TanStack Query, product/category services, and shared UI components.

```text
ProductListPage
    |
    v
URL Search Parameters
    |
    v
useProductListing
    |
    v
TanStack Query
    |
    v
Product Service
    |
    v
Axios + Zod
    |
    v
DummyJSON API
```

The URL is the single source of truth for applied listing state. Local state is used only for the search input draft.

### 2.2. URL Contract

| Parameter  | Description                   | Default        |
| ---------- | ----------------------------- | -------------- |
| `q`        | Search keyword                | Empty          |
| `category` | Category slug                 | All categories |
| `sortBy`   | Sort field: `price`           | None           |
| `order`    | `asc` or `desc`               | None           |
| `page`     | Positive, 1-based page number | `1`            |

Example:

```text
/products?q=phone&category=smartphones&sortBy=price&order=asc&page=2
```

URL normalization:

- Trim search whitespace while preserving case and Unicode.
- Omit default values and invalid sorting parameters.
- Normalize duplicate parameters and invalid page numbers.
- Preserve unrelated URL parameters.
- Remove unknown categories only after successful category loading.

### 2.3. Search and Navigation

- Apply search after a 400 ms debounce.
- Reset pagination when search, category, or sorting changes.
- Restore listing state on reload and Back/Forward navigation.
- Cancel pending search timers during explicit actions and navigation.
- Use complete listing-state query keys to isolate cached results.
- Forward `AbortSignal` to cancel obsolete requests.

Debounced search and automatic URL corrections use history replacement. Explicit user actions use history push when the applied state changes.

### 2.4. Combined Query Strategy

DummyJSON does not reliably support combining keyword search with the category query parameter.

Phase 5 therefore uses a hybrid strategy for search + category combinations:

```text
Fetch complete search candidates (limit=0)
    |
    v
Validate candidate completeness
    |
    v
Filter by category
    |
    v
Sort the complete matching collection
    |
    v
Calculate filtered total
    |
    v
Apply pagination
```

Candidate validation requires:

- Returned offset equals zero.
- Product count equals the reported total.
- Product IDs are unique.

Invalid or incomplete candidate sets produce a normalized validation error.

Sorting uses deterministic price and ID ordering. Pagination is applied only after filtering and sorting the complete matching collection.

Other supported query combinations use the existing server-side API endpoints.

### 2.5. Pagination

- Page size: 12 products.
- Offset: `(page - 1) * 12`.
- Total pages: `Math.ceil(total / 12)`.
- Previous/Next controls respect page boundaries.
- Out-of-range pages are corrected using the current query total.
- Partial final pages are supported.

### 2.6. UI and Feedback

The listing supports:

- Search, category, price sort, and reset controls.
- Result count and pagination controls.
- Loading skeletons.
- Empty state with filter reset.
- Error state with retry.
- Background loading and error feedback.
- Independent category loading, error, and retry.
- Responsive layout and keyboard-accessible controls.

Existing ProductCard, stock badge, and Product Detail navigation are preserved.

## 3. API Integration

### 3.1. API Capability Matrix

| ID                | Capability                      | Result                 |
| ----------------- | ------------------------------- | ---------------------- |
| API-01            | Product listing and pagination  | PASS                   |
| API-02            | Product detail                  | PASS                   |
| API-03            | Keyword search                  | PASS                   |
| API-04            | Category listing                | PASS                   |
| API-05            | Category products               | PASS                   |
| API-06            | Price sorting                   | PASS                   |
| API-07            | Complete product collection     | PASS                   |
| API-08            | Search with category parameter  | UNSUPPORTED (optional) |
| API-09            | Category + sort + pagination    | PASS                   |
| API-09-CROSS-PAGE | Category cross-page consistency | PASS                   |
| API-10            | Search + sort + pagination      | PASS                   |
| API-10-CROSS-PAGE | Search cross-page consistency   | PASS                   |
| API-11            | Complete search candidates      | PASS                   |
| NEGATIVE-404      | Missing product handling        | PASS                   |

API-08 is an optional provider capability probe, not a required application check. The hybrid strategy handles this provider limitation.

### 3.2. Final Live Verification

Command:

```powershell
node --experimental-strip-types .\scripts\verify-live-api.mjs
```

Verification timestamp: `2026-12-25T18:42:02.257Z`.

| Metric                          | Result     |
| ------------------------------- | ---------- |
| Required checks                 | 13/13 PASS |
| Required failures               | 0          |
| Malformed or assertion failures | 0          |
| Exit code                       | 0          |

Cross-page results:

| Check                     | Category | Search |
| ------------------------- | -------: | -----: |
| Total products            |       16 |     23 |
| Page 1                    |       12 |     12 |
| Page 2                    |        4 |     11 |
| Metadata                  |     PASS |   PASS |
| Unique IDs                |     PASS |   PASS |
| Cross-page price ordering |     PASS |   PASS |

The `phone` search returned 23 candidates, including 16 matching smartphones. These counts are point-in-time verification evidence, not hardcoded application values.

The final successful verifier run was executed by the user. Earlier Codex runs were blocked by network restrictions.

The verifier validates provider behavior, not direct live execution of the production hybrid service. The hybrid service is covered separately by deterministic tests and user-reported browser smoke verification.

## 4. Technical Review and Remediation

| Finding   | Resolution                                                                                             | Status                  |
| --------- | ------------------------------------------------------------------------------------------------------ | ----------------------- |
| P5A3-F-01 | Preserve selected category during loading/error and replace temporary options after successful loading | RESOLVED                |
| P5A3-F-02 | Fix pending debounce races and add history/navigation regression tests                                 | RESOLVED                |
| P5A3-F-03 | Add pagination boundary, equal-price ordering, and cross-page consistency tests                        | RESOLVED                |
| P5A3-F-04 | Correct cross-page verifier assertions and verify live results                                         | RESOLVED                |
| P5A3-F-05 | Candidate-only cache optimization                                                                      | DEFERRED / NON-BLOCKING |

### Key Technical Corrections

**Candidate completeness:** Reject nonzero offsets, incomplete collections, and duplicate product IDs before applying hybrid processing.

**Debounce race:** Cancel pending timers synchronously during explicit actions and location changes to prevent stale search updates.

**Cross-page verifier:** The previous verifier incorrectly expected a response limit of 12 on partial final pages and imposed an undocumented provider ID tie-break. The corrected verifier validates actual returned counts, metadata, unique IDs, and price ordering without requiring provider ID ordering for equal prices.

### Deferred Optimization

Combined listing states may download the same complete search candidate collection again when category, sorting, or pagination changes.

Exact-state query caching remains active. Candidate-only caching is deferred until performance measurements justify additional complexity.

## 5. Testing and Quality Gates

### 5.1. Automated Tests

| Metric        | Baseline | Final |
| ------------- | -------: | ----: |
| Passed tests  |      243 |   286 |
| Test files    |       14 |    16 |
| Failed tests  |        0 |     0 |
| Skipped tests |        0 |     0 |

**43 additional automated tests** were introduced during Phase 5.

Main coverage:

- URL parsing, normalization, and restoration.
- Search debounce and navigation race handling.
- Category loading, error, and retry.
- Combined filtering, sorting, and pagination.
- Candidate completeness validation.
- Equal-price ordering and cross-page uniqueness.
- Pagination boundaries and page correction.
- Query cache isolation and request cancellation.
- UI feedback states and Product Detail navigation.
- Cross-page verifier regression cases.

Automated tests use deterministic mocks and do not replace live API or browser verification.

### 5.2. Quality Gates

| Command                     | Result |
| --------------------------- | ------ |
| `pnpm run typecheck`        | PASS   |
| `pnpm run lint`             | PASS   |
| `pnpm run format:check`     | PASS   |
| `pnpm run test`             | PASS   |
| `pnpm run build`            | PASS   |
| `pnpm audit`                | PASS   |
| `git diff --check`          | PASS   |
| `git diff --cached --check` | PASS   |

**Quality gates: 8/8 PASS.**

The user-executed dependency audit reported no known vulnerabilities.

### 5.3. Browser Smoke Verification

The user reported **15/15 PASS** for the reduced browser smoke checklist, covering:

- Default listing, search, category, sorting, and reset.
- Combined filters, pagination, totals, and cross-page ordering.
- URL reload and Back/Forward restoration.
- 375px mobile layout.
- Keyboard navigation and visible focus.
- Product Detail navigation and console checks.

Codex did not independently execute browser verification because its browser host was unavailable.

The smoke checklist does not establish comprehensive accessibility, screen-reader, or cross-browser compatibility coverage.

## 6. Requirements and Acceptance

### 6.1. Requirements Traceability

| ID       | Requirement                         | Status  |
| -------- | ----------------------------------- | ------- |
| P5-FR-01 | Keyword search                      | PASS    |
| P5-FR-02 | Category filtering                  | PASS    |
| P5-FR-03 | Price sorting                       | PASS    |
| P5-FR-04 | Pagination                          | PASS    |
| P5-FR-05 | Combined queries                    | PASS    |
| P5-FR-06 | URL-driven state                    | PASS    |
| P5-FR-07 | Direct URL and reload restoration   | PASS    |
| P5-FR-08 | Back/Forward restoration            | PASS    |
| P5-FR-09 | Debounce and race handling          | PASS    |
| P5-FR-10 | Category loading/error/retry        | PASS    |
| P5-FR-11 | Accurate totals and page correction | PASS    |
| P5-FR-12 | Responsive and accessible controls  | PARTIAL |
| P5-FR-13 | Preserve Phase 4 behavior           | PASS    |
| P5-FR-14 | Live API verification               | PASS    |
| P5-FR-15 | Browser verification                | PARTIAL |

**Total: 13 PASS, 2 PARTIAL / ACCEPTED EXCEPTION.**

These are internal Phase 5 tracking IDs. The original assignment document was unavailable.

### 6.2. Acceptance Criteria

| ID       | Criterion                                 | Status  |
| -------- | ----------------------------------------- | ------- |
| P5-AC-01 | Verified repository baseline              | PASS    |
| P5-AC-02 | Data Layer reuse                          | PASS    |
| P5-AC-03 | Search and debounce                       | PASS    |
| P5-AC-04 | Category filter and retry                 | PASS    |
| P5-AC-05 | Price sorting                             | PASS    |
| P5-AC-06 | Pagination and page correction            | PASS    |
| P5-AC-07 | Combined queries and totals               | PASS    |
| P5-AC-08 | Canonical URL restoration                 | PASS    |
| P5-AC-09 | History and debounce reconciliation       | PASS    |
| P5-AC-10 | Cache isolation and cancellation          | PASS    |
| P5-AC-11 | UI feedback states                        | PASS    |
| P5-AC-12 | Responsive and accessibility verification | PARTIAL |
| P5-AC-13 | Preserve Phase 4 behavior and navigation  | PASS    |
| P5-AC-14 | Live API verification                     | PASS    |
| P5-AC-15 | Automated regression and quality gates    | PASS    |
| P5-AC-16 | Browser verification                      | PARTIAL |
| P5-AC-17 | Documentation and Git review              | PASS    |

**Total: 15 PASS, 2 PARTIAL / ACCEPTED EXCEPTION.**

### 6.3. Definition of Done

| Item                                | Status                       |
| ----------------------------------- | ---------------------------- |
| Implementation completed            | PASS                         |
| Automated regression                | PASS                         |
| Typecheck and lint                  | PASS                         |
| Format and production build         | PASS                         |
| Live API verification               | PASS                         |
| Browser/manual verification         | PARTIAL / ACCEPTED EXCEPTION |
| No known blocking production defect | PASS                         |
| Official user acceptance            | ACCEPTED WITH EXCEPTIONS     |

### 6.4. Accepted Exceptions

| Related IDs        | Exception                                         |
| ------------------ | ------------------------------------------------- |
| P5-FR-12, P5-AC-12 | Reduced responsive and accessibility verification |
| P5-FR-15, P5-AC-16 | Reduced browser compatibility verification        |

These criteria retain their PARTIAL technical verification status.

Phase 4 exceptions P4-AC-08, P4-DOD-09, and 4A-F-01 remain unchanged.

No known blocking production defect remains.

## 7. Changed Files

Total: **15 files**.

### Production Source (5)

```text
src/
├── constants/
│   └── query-keys.ts
├── hooks/
│   └── useProductListing.ts
├── pages/
│   └── ProductListPage.tsx
├── services/
│   └── product.service.ts
└── utils/
    └── product-listing-state.ts
```

### Verification Scripts (2)

```text
scripts/
├── cross-page-api-checks.mjs
└── verify-live-api.mjs
```

### Tests (6)

```text
tests/
├── integration/
│   ├── product-listing.test.tsx
│   └── routing.test.tsx
└── unit/
    ├── constants/query-keys.test.ts
    ├── scripts/cross-page-api-checks.test.ts
    ├── services/product.service.test.ts
    └── utils/product-listing-state.test.ts
```

### Documentation (2)

```text
README.md
docs/phase-05-search-filter-sort-pagination.md
```

## 8. Final Status and Git Closure

### 8.1. Final Summary

| Verification                      | Final Result                   |
| --------------------------------- | ------------------------------ |
| Implementation                    | COMPLETE                       |
| Automated tests                   | 286/286 PASS                   |
| Quality gates                     | 8/8 PASS                       |
| Required live API checks          | 13/13 PASS                     |
| Browser smoke                     | 15/15 PASS                     |
| Requirements traceability         | 13 PASS, 2 accepted exceptions |
| Acceptance criteria               | 15 PASS, 2 accepted exceptions |
| Remediation findings              | 4 RESOLVED, 1 DEFERRED         |
| Known blocking production defects | 0                              |
| Official acceptance               | ACCEPTED WITH EXCEPTIONS       |

### 8.2. Git Closure

Review the worktree before staging:

```powershell
git branch --show-current
git status --short
git diff --stat
git diff --check
```

After confirming that only the 15 Phase 5 files are present:

```powershell
git add .
git diff --cached --check
git commit -m "feat(products): implement search, filtering, sorting and pagination"

git switch develop
git merge --no-ff feat/phase-5-search-filter-sort-pagination

git status
git log --oneline --graph --decorate -10
```
