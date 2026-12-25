# Phase 4 - Product Listing & API Integration

## 1. Executive Summary

The existing Product Listing route now requests the first 12 products from DummyJSON through the Phase 2 `useProducts` hook and renders typed product cards. Initial loading, API failure and retry, empty results, cached background refresh, recovery, product links, and image fallback are covered by existing and new automated tests. Automated gates pass, and the user reports 86/86 manual browser, responsive, and accessibility checks passing. On 2026-12-25 the user officially accepted Phase 4 with the P4-AC-08 and P4-DOD-09 traceability exceptions, accepting the existing stock badge.

## 2. Objectives and Scope

Implemented the Phase 4 listing and API integration only. Search, filtering, sorting, interactive pagination, product detail fetching, cart, checkout, payment, and order workflows remain out of scope. No dependency or Data Layer change was needed.

## 3. Phase 3.5 Baseline

- Branch: `feat/phase-4-product-listing`; HEAD `6b5ded8` (`feat(ui): align existing surfaces with NovaStore Blue`). The branch was already present and contains the Phase 3.5 implementation.
- Initial worktree and index were clean. Baseline suite: 234/234 tests, 13 files.
- Baseline typecheck, lint, format check, test, build, dependency audit, `git diff --check`, and `git diff --cached --check` passed.
- Phase 3.5 report records browser/manual viewport checks as outstanding. Phase 3 accessibility evidence exceptions remain historical exceptions.
- The original assignment and project requirements audit were not found in the current tree. The Phase 2 API Survey was recovered read-only from commit `124948b`; it is historical supporting evidence, not a substitute for the original assignment.

## 4. Requirements Traceability

The deleted API Survey and Phase 2 Final Report were recovered read-only from commit `124948b`. The Survey marks API-01 (`GET /products?limit=12&skip=0`) as required and describes `title`, `price`, `rating`, numeric `stock` (available stock), and `thumbnail` in the Product model. The current consolidated Phase 2 report preserves the endpoint, response metadata, required Product fields, typed services/hooks, and validation contract.

The historical Phase 2 report has these relevant Data Layer traceability IDs:

| Historical ID | Requirement                 | Phase 4 relationship and evidence                                                                                                                 |
| ------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| REQ-04        | Product Type Safety         | Product props remain inferred from the existing Product Zod schema; product fields render through typed ProductCard props.                        |
| REQ-06        | Runtime response validation | Existing Product Service validates collection responses; malformed responses remain errors.                                                       |
| REQ-07        | Product listing             | Existing listing service/hook is used; API-01 is live-verified with limit 12 and skip 0.                                                          |
| REQ-12        | Pagination                  | Existing parameter normalization supplies limit/skip; Phase 4 intentionally fixes the initial request at 12/0 and adds no interactive pagination. |
| REQ-15        | Query Hooks                 | ProductListPage uses the existing useProducts hook.                                                                                               |
| REQ-16        | QueryClient configuration   | Existing cache policy is unchanged.                                                                                                               |
| REQ-17        | Retry Policy                | Existing automatic retry policy is unchanged; user-triggered Retry calls the same query's refetch.                                                |
| REQ-18        | Request Cancellation        | Existing AbortSignal path from query to service is unchanged.                                                                                     |

These are Phase 2 Data Layer requirements; the recovered documents do not establish that they are original assignment IDs. The deleted API Survey describes numeric stock as available stock but does not specify whether a listing card must render the numeric quantity. The original assignment text is unavailable, so this UI requirement remains unresolved and P4-AC-08 is PARTIAL.

The consolidated Phase 2 report preserves the relevant listing endpoint, Product fields, response shape, service/hook architecture, validation, retry, and cancellation contracts. It does not reproduce every Postman survey measurement, advanced-query observation, or detailed error-case table from the deleted 792-line API Survey. Historical files remain readable from Git; none were restored to the working tree.

P4-AC-01–20 are engineering acceptance criteria supplied for Phase 4, not original assignment requirements. No original assignment requirement IDs were found in the current source set or recovered Phase 2 documents.

## 5. Implementation Steps 4.1–4.12

| Step                                          | Result  | Evidence                                                                                                                                  |
| --------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 4.1 Baseline and readiness                    | PASS    | Clean Phase 3.5 feature branch; 234 baseline tests; baseline gates passed.                                                                |
| 4.2 Requirements and design                   | PARTIAL | Historical API Survey and Phase 2 traceability recovered; original assignment/audit unavailable, and numeric stock display is unresolved. |
| 4.3 Data Layer contract                       | PASS    | Existing `useProducts`, default limit/skip, query key, service, Zod schema, normalized errors, retry and AbortSignal reviewed; unchanged. |
| 4.4 Page integration                          | PASS    | ProductListPage uses fixed `{ limit: 12, skip: 0 }` and `useProducts`.                                                                    |
| 4.5 Product presentation                      | PASS    | Existing ProductGrid and ProductCard render validated data and `/products/:id` links; components remain presentational.                   |
| 4.6 Loading and refresh                       | PASS    | Twelve ProductCardSkeletons on initial pending; cached cards remain during background refetch.                                            |
| 4.7 Error, retry and empty                    | PASS    | ErrorState refetches; valid empty results use ProductGrid's EmptyState; background errors retain cached cards.                            |
| 4.8 Thumbnail resilience                      | PASS    | Existing ProductCard fallback and regression tests cover failed and missing thumbnail presentation.                                       |
| 4.9 Responsive and accessibility              | PASS    | User-confirmed manual verification: 40/40 responsive and 20/20 accessibility checks; see section 11. Codex did not perform these checks.  |
| 4.10 Integration and regression tests         | PASS    | Nine focused ProductListPage integration tests plus all prior tests pass.                                                                 |
| 4.11 Live API and quality gates               | PASS    | Existing live verifier and all six final quality gates pass.                                                                              |
| 4.12 Documentation and acceptance preparation | PARTIAL | README and this report updated; original assignment IDs unavailable; user acceptance remains pending.                                     |

## 6. Architecture and Data Flow

```text
ProductListPage -> useProducts({ limit: 12, skip: 0 }) -> TanStack Query
 -> existing Product Service -> shared Axios client -> DummyJSON
 -> existing Zod response validation -> ProductsResponse -> ProductGrid -> ProductCard
```

ProductListPage owns query-state presentation and retry. ProductGrid and ProductCard receive typed props and do not fetch or own server state. The existing query cache and cancellation/retry policy are unchanged.

## 7. Product Listing UI States

- **Initial pending:** a responsive grid of 12 decorative ProductCardSkeletons.
- **Success:** product image, title, USD price with two decimal places, one-decimal rating, stock availability badge, and Product Detail links. Whether numeric stock quantity must also be shown cannot be confirmed without the original assignment.
- **Empty success:** existing EmptyState through ProductGrid.
- **Initial failure:** normalized safe ApiError message or generic fallback, with Retry. While a retry is pending, the listing returns to its loading state and the retry control is no longer available.
- **Background fetching:** cached products stay visible with a brief status message.
- **Background refetch failure:** cached products remain visible with an ErrorState and Retry.
- **Broken or missing thumbnail:** existing accessible fallback replaces the image; it does not repeatedly load the failed URL.

## 8. Files Changed

- `src/pages/ProductListPage.tsx` — listing query and UI-state orchestration.
- `src/components/ui/ErrorState.tsx` — optional loading/busy presentation for retry.
- `tests/integration/product-listing.test.tsx` — nine integration tests through the existing query hook and controlled service boundary.
- `tests/integration/routing.test.tsx` — provides QueryClient and a controlled empty response to the pre-existing route tests now that ProductListPage consumes server state.
- `README.md` — reflects implemented listing and links this report.
- `docs/phase-04-product-listing.md` — this implementation and verification record.

No files were deleted. ProductGrid, ProductCard, routes, schemas, services, hooks, query configuration, lockfile, and dependencies were not changed. Existing service tests already verify that invalid product collection payloads fail Zod validation instead of becoming empty data.

## 9. Automated Test Results

- Baseline: **234 tests**, **13 files**.
- Added: **9 tests** in `tests/integration/product-listing.test.tsx`.
- Final: **243 tests**, **14 files**, all pass; zero failed and zero skipped.
- New coverage: fixed request parameters and rendered product fields, Product Detail navigation, initial skeletons, empty response, edge values/long title, initial API failure, pending/successful retry, repeated recovery after failed retry, background cached-data retention, background failure retention/recovery for non-empty and empty cached collections.
- Existing product UI tests cover zero rating/stock, image failure/missing image fallback, card layout, and skeleton behavior. Existing product service tests cover invalid response rejection by Zod.

## 10. Live API Verification

Ran `node --experimental-strip-types .\scripts\verify-live-api.mjs`: exit 0. API-01 `GET /products?limit=12&skip=0` returned HTTP 200 with JSON content type; JSON parsing, existing collection schema, and 12-product/limit/skip assertions passed. The verifier's other existing positive cases (API-02 through API-06) and expected negative 404 also passed. These extra checks are verifier coverage, not newly implemented features.

## 11. Browser, Responsive and Accessibility Verification

Automated checks confirm route-link destination, accessible product image names, heading and error roles, loading semantics, Retry behavior, and existing ProductCard fallback. Responsive breakpoints are provided by ProductGrid's existing 1/2/3/4-column grid.

The user reports completing these checks on the local application; this is user-confirmed evidence, not an independent Codex browser run:

| Category          | Result                                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Success state     | 12/12 PASS                                                                                                                                      |
| Loading state     | 6/6 PASS                                                                                                                                        |
| Error and Retry   | 8/8 PASS                                                                                                                                        |
| Responsive design | 40/40 PASS across 320, 375, 768, 1024, and 1440 px                                                                                              |
| Accessibility     | 20/20 PASS, including keyboard/focus, accessible names, semantics, loading/error feedback, contrast, 200% zoom, and non-color-only stock status |
| Total             | 86/86 PASS                                                                                                                                      |

The user reports successful product rendering, 12 products, fields/detail navigation, correct request parameters/HTTP response, loading, error recovery, responsive behavior, and no abnormal JavaScript errors. No screenshots, browser version, or numeric contrast measurements were supplied. No full WCAG conformance is claimed; Phase 3 accepted evidence exceptions remain historical exceptions.

## 12. Acceptance Criteria

| ID       | Status                       | Evidence / limitation                                                                                                                                   |
| -------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P4-AC-01 | PASS                         | Page uses `useProducts`; live API-01 verifies actual 12/0 DummyJSON response.                                                                           |
| P4-AC-02 | PASS                         | Existing hook/service/query key reused; no duplicate client or hook.                                                                                    |
| P4-AC-03 | PASS                         | Existing response schema is retained; service test rejects malformed collections.                                                                       |
| P4-AC-04 | PASS                         | Product title asserted in integration test.                                                                                                             |
| P4-AC-05 | PASS                         | Thumbnail URL and accessible image name asserted; fallback covered by existing UI tests.                                                                |
| P4-AC-06 | PASS                         | `$129.50` and `$0.00` asserted; existing formatter retained.                                                                                            |
| P4-AC-07 | PASS                         | Rating 4.6 and zero rating accessible label asserted.                                                                                                   |
| P4-AC-08 | PARTIAL — Accepted Exception | Availability badge is asserted; user accepts this presentation because the original assignment wording is unavailable to verify numeric stock quantity. |
| P4-AC-09 | PASS                         | Integration test activates `/products/12` detail link.                                                                                                  |
| P4-AC-10 | PASS                         | Integration test asserts 12 initial skeleton cards.                                                                                                     |
| P4-AC-11 | PASS                         | Deferred background refetch retains cached products; failed refetch retains non-empty and empty cached states.                                          |
| P4-AC-12 | PASS                         | Initial normalized API error displays ErrorState.                                                                                                       |
| P4-AC-13 | PASS                         | Retry request count, pending state, successful recovery, and later retry recovery asserted.                                                             |
| P4-AC-14 | PASS                         | Valid empty collection shows EmptyState and no alert.                                                                                                   |
| P4-AC-15 | PASS                         | Existing UI tests verify failed/missing image fallback.                                                                                                 |
| P4-AC-16 | PASS                         | User-confirmed 40/40 responsive checks across 320/375/768/1024/1440 px; not independently performed by Codex.                                           |
| P4-AC-17 | PASS                         | User-confirmed 20/20 accessibility checks; no full WCAG conformance claim.                                                                              |
| P4-AC-18 | PASS                         | ProductGrid/ProductCard source remains presentational and unchanged.                                                                                    |
| P4-AC-19 | PASS                         | 243/243 automated tests pass across 14 files.                                                                                                           |
| P4-AC-20 | PASS                         | Quality gates, documentation, scope/Git review, and user-confirmed manual verification are recorded.                                                    |

**Aggregate: 19 PASS, 1 PARTIAL (P4-AC-08).**

The user explicitly accepted the P4-AC-08 partial status and its traceability limitation on 2026-12-25.

## 13. Final Quality Gates

| Command                     | Result                                       |
| --------------------------- | -------------------------------------------- |
| `pnpm.cmd run typecheck`    | PASS, exit 0                                 |
| `pnpm.cmd run lint`         | PASS, exit 0                                 |
| `pnpm.cmd run format:check` | PASS, exit 0                                 |
| `pnpm.cmd run test`         | PASS, exit 0; 243/243 tests                  |
| `pnpm.cmd run build`        | PASS, exit 0                                 |
| `pnpm.cmd audit`            | PASS, exit 0; no known vulnerabilities found |
| `git diff --check`          | PASS, exit 0                                 |
| `git diff --cached --check` | PASS, exit 0; index empty                    |

## 14. Known Limitations and Review Findings

- **4A-F-01 — ACCEPTED EXCEPTION:** ProductCard shows availability status rather than numeric stock quantity. Recovered API documentation defines a numeric available-stock field but does not state the listing UI requirement. The original assignment is unavailable. No source defect is confirmed. On 2026-12-25 the user accepted the existing badge and the P4-AC-08/P4-DOD-09 partial statuses. ProductCard was not changed.
- **4A-F-02 — RESOLVED:** the user supplied manual verification evidence totaling 86/86 PASS. This replaces the previous current blocker; it remains user-performed evidence, not Codex-independent observation.
- **4A-F-03 — RESOLVED, P3:** a focused integration test now covers failed background refetch with an empty cached collection and successful recovery.
- **4A-F-04 — RESOLVED, P3:** Section 16 now includes `tests/integration/routing.test.tsx`, matching Section 8.

The original assignment source and project requirements audit were not found in the current tree or reviewed historical paths. No matching Git history exists for the audit's expected path, which does not establish whether a differently named or external copy exists. The API Survey and Phase 2 Final Report were recovered from `124948b`, but do not supply original assignment IDs or settle numeric stock rendering. Live API connectivity is verified successfully.

## 15. Definition of Done

| ID        | Status                       | Evidence                                                                                                        |
| --------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| P4-DOD-01 | PASS                         | Phase 3.5 baseline verified at 234 tests and passing gates.                                                     |
| P4-DOD-02 | PASS                         | Listing uses fixed query; API-01 and integration behavior verified.                                             |
| P4-DOD-03 | PASS                         | Loading, initial error, retry, empty, and fallback tests pass.                                                  |
| P4-DOD-04 | PASS                         | NovaStore Blue page/card styling retained.                                                                      |
| P4-DOD-05 | PASS                         | User-confirmed 40/40 responsive and 20/20 accessibility checks; Codex did not independently perform them.       |
| P4-DOD-06 | PASS                         | 243 tests pass, none skipped.                                                                                   |
| P4-DOD-07 | PASS                         | Six automated gates plus both Git whitespace checks pass.                                                       |
| P4-DOD-08 | PASS                         | No Phase 5+ behavior, dependency, or Data Layer changes.                                                        |
| P4-DOD-09 | PARTIAL — Accepted Exception | Phase report and P4-AC mapping added; original assignment IDs unavailable and numeric stock wording unresolved. |
| P4-DOD-10 | PASS                         | User explicitly accepted Phase 4 with the P4-AC-08 and P4-DOD-09 exceptions on 2026-12-25.                      |

**Aggregate: 9 PASS, 1 PARTIAL (accepted exception).**

## 16. Git Review

Phase 3.5 commit `6b5ded8` was the clean starting point. Current worktree changes include ProductListPage, ErrorState retry loading state, the listing integration test, the routing test QueryClient/service harness, README, and this report. No dependency or lockfile change. The index remains empty. No files staged, committed, pushed, merged, rebased, reset, stashed, or discarded. Phase 4A.8 remains pending manual Git closure.

## 17. Phase 5 Readiness

**READY TO PROCEED after Git closure.** The user accepted the original-assignment traceability limitation and current stock badge as the P4-AC-08/P4-DOD-09 exceptions. Phase 5 implementation has not started.

## 18. Final Acceptance Status

- **Technical implementation:** COMPLETE.
- **Automated verification:** PASS; final gates and live API verifier pass.
- **User-confirmed manual verification:** PASS, 86/86; not independently performed by Codex.
- **Requirement traceability:** PARTIAL — Accepted Exception for numeric stock display and original assignment IDs.
- **Official Phase 4 acceptance:** ACCEPTED WITH EXCEPTIONS on 2026-12-25.
- **Official user decision:** “Tôi chính thức nghiệm thu Phase 4 với ngoại lệ Requirements Traceability P4-AC-08 và P4-DOD-09. Tôi chấp nhận giữ nguyên stock badge hiện tại.”
- **Phase 4A.7:** COMPLETE.
- **Phase 4A.8:** PENDING GIT COMMIT AND MERGE.
