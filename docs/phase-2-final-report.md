# Phase 2 — API Integration & Data Layer

## 1. Executive Summary

Phase 2's technical data layer is implemented, tested, and suitable as the basis for later UI work. The current suite passes 204/204 tests across 12 files. A source review found and corrected one QueryClient retention-time arithmetic typo. API and project documentation were updated to reflect the current status, and the Postman environment now supplies the DummyJSON base URL.

The user provided a successful local run of `scripts/verify-live-api.mjs` at `2026-12-24T09:55:44.831Z`: six positive operations returned HTTP 200, parsed as JSON, passed the existing Zod schemas and business assertions with zero schema issues; the negative product request returned the expected 404; process exit code was 0. Codex did not independently execute those successful requests. The user also confirmed the Phase 2 Final Knowledge Check at 20/20 PASS, separate from the Phase 2.12 result of 15/15 PASS.

| Measure                                 | Result                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------- |
| Requirements traceability               | 20/20 PASS                                                                |
| API acceptance                          | 6/6 smoke tests PASS; negative 404 PASS                                   |
| Live response Zod compatibility         | 6/6 PASS; zero schema issues                                              |
| Test baseline / final                   | 204/204; 12 files                                                         |
| Final quality gates                     | 6/6 PASS                                                                  |
| Acceptance criteria                     | 60/60 PASS                                                                |
| Confirmed findings                      | 1; resolved                                                               |
| Unresolved blocking findings            | 0                                                                         |
| Accepted technical limitations          | 4 (TD-01 to TD-04)                                                        |
| New dependencies / architecture changes | 0 / none                                                                  |
| Phase 2 progress                        | Technical steps 13/13 (100%); official completion ready for user sign-off |

## 2. Phase Objectives

Verify that the API integration and data layer provide typed product/category contracts, runtime response validation, centralized HTTP and errors, domain services, consistent query identity, TanStack Query state, retry and cancellation behavior, and repeatable automated tests. This report records evidence and explicit verification boundaries; it does not implement later presentation features.

## 3. Implementation Scope

Reviewed the environment configuration, schemas and inferred types, Axios instance and error normalization, product/category services, query parameter normalization, Query Key Factory, five query hooks, QueryProvider, retry policy, Vitest setup and tests, standalone live verifier, README, API Survey, Postman assets, and prior data-layer report.

Phase 2.13 changes are limited to:

- Corrected `gcTime` from `5 * 60_1000` (3,005,000 ms) to `5 * 60_000` (300,000 ms).
- Corrected stale Phase 2 progress and implementation statements in project docs.
- Set the Postman environment's `base_url` to `https://dummyjson.com`.
- Added and ran a standalone local API/Zod verifier; successful execution evidence was supplied by the user.
- Added this final report.

## 4. Technology Stack

Verified from `package.json`: Vite 8.4.3, React 19.3.1, TypeScript 6.0.3, Axios 1.22.0, TanStack Query 5.108.7, Zod 4.6.7, Vitest 5.1.2, Testing Library, jsdom, ESLint, Prettier, and pnpm 12.23.0. Node.js is v26.13.1. No dependency was added.

## 5. Implementation Timeline

The repository history contains Phase 1 commits, while Phase 2 data-layer work existed as uncommitted files at the start of this audit. Exact commit dates or per-step timestamps for Phase 2.1–2.12 cannot be reconstructed from the current Git history, so the table uses the accepted deliverables rather than invented dates.

| Phase steps | Verified deliverable                                 | Evidence                                                                                                  |
| ----------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 2.1–2.3     | API survey, response analysis, API/Postman inventory | `docs/api-survey.md`, Postman collection/environment; historical survey evidence                          |
| 2.4–2.6     | API types, Axios client, normalized errors           | `src/types/`, `src/services/api/`, unit tests                                                             |
| 2.7–2.9     | Product/category services and runtime schemas        | `src/services/`, `src/schemas/`, service/schema tests                                                     |
| 2.10–2.11   | Query keys, QueryProvider and five query hooks       | `src/constants/query-keys.ts`, `src/providers/`, `src/hooks/` and integration tests                       |
| 2.12        | Data-layer testing and acceptance report             | `docs/data-layer-testing.md`; accepted historical 204/204, 50/50 and user-confirmed 15/15 Knowledge Check |
| 2.13        | Final audit and report                               | This report; user-provided API/schema evidence and final Knowledge Check passed                           |

## 6. API Inventory

The API Survey and Postman collection describe product listing, detail, search, category listing/filtering, pagination, sorting, and error/edge cases. The six required smoke-test URLs are listed in §15. The Postman environment now defines `base_url=https://dummyjson.com`; product/category/query variables remain editable placeholders. The API provider is an external runtime dependency.

## 7. Data Layer Architecture

Actual dependency flow is:

```text
React query hooks
  -> TanStack Query / app QueryClient
  -> product or category service
  -> shared Axios apiClient
  -> external DummyJSON API

HTTP response -> service -> Zod parse -> inferred typed result -> query cache/state
HTTP failure -> Axios response interceptor -> ApiError -> service/hook error state
```

Environment/query keys live in constants, TypeScript types in `src/types`, runtime contracts in `src/schemas`, and request/retry normalization in `src/utils`. Inspection found Axios construction centralized in `src/services/api/axios-instance.ts`; services consume that client; hooks consume services; and query keys are centralized. The reviewed source search found no `fetch()` calls, no server-state Zustand store, and no unexplained cycle in the data-layer import direction. The non-null assertion in `src/main.tsx` is the root DOM mount element, outside API data validation.

## 8. Type Safety and Runtime Validation

`tsconfig.app.json` has `strict: true`, `noUncheckedIndexedAccess: true`, and unused-local/parameter checks. Product and category types are inferred from their Zod schemas. Service requests receive `unknown` response data and parse it before returning typed results. Product collection metadata and nested products, category objects/arrays, and review fields are validated. Valid empty collections are preserved. The scoped search found no `any`, TypeScript suppression directives, or `as unknown as` escape hatches in `src`.

Schema behavior is covered by `tests/unit/schemas/product.schema.test.ts` and `category.schema.test.ts`; service boundaries are covered in the product/category service tests. Direct live-payload schema validation could not be performed because live HTTP requests were blocked.

## 9. HTTP Client and Error Handling

`src/constants/env.ts` reads `VITE_API_BASE_URL`, rejects a missing value, and removes trailing slashes. `apiClient` uses this base URL, a 10-second timeout, JSON accept headers, and a response interceptor that normalizes failures while preserving cancellation. `normalizeApiError` distinguishes HTTP, network, timeout, cancellation, validation, and unknown cases and preserves supported status/cause metadata. Service errors propagate; they are not converted to successful empty responses. Unit tests cover this boundary independently from service tests with a mocked Axios client.

## 10. Service Layer Implementation

`src/services/product.service.ts` implements list, detail, search, and category-filter requests with parameter/ID validation, normalization, response parsing, and optional AbortSignal forwarding. `src/services/category.service.ts` implements category listing and category-response validation. Unit tests verify endpoint selection, query parameters, sorting, empty results, malformed responses, propagated errors, and signals. Automated tests do not call DummyJSON.

## 11. Query Key Factory

`src/constants/query-keys.ts` centralizes product list/detail/search/category keys and category-list keys. Product collection parameters are normalized by `src/utils/product-query-params.ts`; search keywords and category slugs are trimmed. Tests verify equivalent normalized identities and separation across IDs, parameters, search terms, categories, sorting, list, and detail.

## 12. TanStack Query Integration

The hooks `useProducts`, `useProduct`, `useSearchProducts`, `useProductsByCategory`, and `useCategories` call their matching services, use centralized keys, and forward Query's signal. Invalid product IDs and blank search/category terms disable their queries. Integration tests use real hook and QueryClient instances, isolate clients, and cover loading, success, error, empty data, cache reuse, parameter changes, and unmount cancellation.

QueryProvider explicitly configures `staleTime: 60_000`, `gcTime: 5 * 60_000` (300,000 ms), `retry: shouldRetryQuery`, and `refetchOnWindowFocus: false`. It does not explicitly configure `retryDelay` or `refetchOnReconnect`; those remain library defaults. The corrected `gcTime` is five minutes.

## 13. Retry and Request Cancellation

`shouldRetryQuery` allows one retry for network errors, timeouts, and HTTP 5xx. It declines HTTP 4xx (including 404 and 429), validation, cancellation, unknown errors, and attempts at/after the retry limit. Unit tests verify the decision function. Actual QueryClient retry execution and custom retry delay are not separately integration-tested.

Hooks consume Query's AbortSignal, services pass it to Axios config, and the client/interceptor preserves cancellation. Unit and integration tests verify signal forwarding and abort on last-observer unmount using an abort-aware service mock. They do not establish cancellation of a live network transport.

## 14. Requirements Traceability Matrix

| ID     | Requirement                   | Implementation                                                  | Test / evidence                                                      | Status |
| ------ | ----------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------- | ------ |
| REQ-01 | API environment configuration | `src/constants/env.ts`                                          | Axios base URL test; `.env.example`                                  | PASS   |
| REQ-02 | Axios HTTP Client             | `src/services/api/axios-instance.ts`                            | `tests/unit/services/axios-instance.test.ts`                         | PASS   |
| REQ-03 | Error normalization           | `src/services/api/api-error.ts`                                 | `tests/unit/services/api-error.test.ts`; interceptor tests           | PASS   |
| REQ-04 | Product Type Safety           | `src/types/product.types.ts`, `src/schemas/product.schema.ts`   | Product schema and typecheck                                         | PASS   |
| REQ-05 | Category Type Safety          | `src/types/category.types.ts`, `src/schemas/category.schema.ts` | Category schema and typecheck                                        | PASS   |
| REQ-06 | Runtime response validation   | `src/services/api/response-validation.ts`, service files        | Unit tests and user verifier: all six live schemas pass, zero issues | PASS   |
| REQ-07 | Product listing               | `src/services/product.service.ts`                               | Unit tests and user-reported API-01 assertions PASS                  | PASS   |
| REQ-08 | Product detail                | `src/services/product.service.ts`                               | Unit tests and user-reported API-02 assertions PASS                  | PASS   |
| REQ-09 | Product search                | `src/services/product.service.ts`                               | Unit tests and user-reported API-03 assertions PASS                  | PASS   |
| REQ-10 | Category listing              | `src/services/category.service.ts`                              | Unit tests and user-reported API-04 assertions PASS                  | PASS   |
| REQ-11 | Category filtering            | `src/services/product.service.ts`                               | Unit tests and user-reported API-05 assertions PASS                  | PASS   |
| REQ-12 | Pagination                    | `src/utils/product-query-params.ts`, product service            | Unit tests and API-01/06 user assertions PASS                        | PASS   |
| REQ-13 | Sorting                       | `src/utils/product-query-params.ts`, product service            | Unit tests and API-06 user assertion PASS                            | PASS   |
| REQ-14 | Query Key Factory             | `src/constants/query-keys.ts`                                   | `tests/unit/constants/query-keys.test.ts`                            | PASS   |
| REQ-15 | Query Hooks                   | `src/hooks/*.ts`                                                | 18 query integration tests                                           | PASS   |
| REQ-16 | QueryClient configuration     | `src/providers/QueryProvider.tsx`                               | Source audit; full gates; corrected gcTime                           | PASS   |
| REQ-17 | Retry Policy                  | `src/utils/query-retry.ts`                                      | 15 retry decision tests                                              | PASS   |
| REQ-18 | Request Cancellation          | Hooks, services, Axios client                                   | Unit forwarding/client and hook unmount tests                        | PASS   |
| REQ-19 | Automated Testing             | `tests/`, `vite.config.ts`                                      | Current full suite 204/204; stability below                          | PASS   |
| REQ-20 | Technical Documentation       | `docs/`                                                         | README, API Survey, data report, this report                         | PASS   |

## 15. API Acceptance Testing

The first audit's PowerShell attempts failed before an HTTP response with `System.Net.WebException: Unable to connect to the remote server`; this historical result is preserved and is not an unresolved project blocker. The user later ran the standalone verifier successfully in a network-enabled local shell. These are user-provided results, not independently executed by Codex. The verifier timestamp is `2026-12-24T09:55:44.831Z`, process exit code 0.

| API      | Endpoint                                        | HTTP | JSON | Schema | Assertions | Schema issues | Duration | Result               |
| -------- | ----------------------------------------------- | ---: | ---- | ------ | ---------- | ------------: | -------: | -------------------- |
| API-01   | `GET /products?limit=12&skip=0`                 |  200 | PASS | PASS   | PASS       |             0 |   952 ms | PASS (user-provided) |
| API-02   | `GET /products/1`                               |  200 | PASS | PASS   | PASS       |             0 |   803 ms | PASS (user-provided) |
| API-03   | `GET /products/search?q=phone`                  |  200 | PASS | PASS   | PASS       |             0 |  1087 ms | PASS (user-provided) |
| API-04   | `GET /products/categories`                      |  200 | PASS | PASS   | PASS       |             0 |  1087 ms | PASS (user-provided) |
| API-05   | `GET /products/category/smartphones`            |  200 | PASS | PASS   | PASS       |             0 |  1087 ms | PASS (user-provided) |
| API-06   | `GET /products?limit=12&sortBy=price&order=asc` |  200 | PASS | PASS   | PASS       |             0 |  1085 ms | PASS (user-provided) |
| Negative | `GET /products/999999999`                       |  404 | N/A  | N/A    | PASS       |           N/A |   224 ms | PASS (user-provided) |

All six positive responses included `Content-Type: application/json; charset=utf-8`, `schemaIssues: []`, and passed assertions. The user-provided verifier run closed live payload schema compatibility. Codex previously ran the same script in a restricted environment at `2026-12-24T09:42:18.586Z`; all fetches failed there and no payload was parsed. The historical environment restriction does not override the subsequent successful user run.

```powershell
node --experimental-strip-types .\scripts\verify-live-api.mjs
```

The helper imports existing product/category schemas and does not add live network calls to Vitest. It reports status, JSON parse, schema result, endpoint assertions, schema issues and duration without printing response payloads.

## 16. Automated Testing Results

The current final run after the `gcTime` correction passed 12 test files and 204 tests, with zero failed or skipped tests. Unit tests: 180; data-query integration: 18; routing integration: 6. No `.only`, `.skip`, or `.todo` was found. Automated tests mock service/HTTP boundaries and do not require live DummyJSON.

| Metric                       | Phase 2.12 baseline | Phase 2.13 final | Difference |
| ---------------------------- | ------------------: | ---------------: | ---------: |
| Test files                   |                  12 |               12 |          0 |
| Total tests                  |                 204 |              204 |          0 |
| Unit tests                   |                 180 |              180 |          0 |
| Data query integration tests |                  18 |               18 |          0 |
| Routing integration tests    |                   6 |                6 |          0 |
| Passed tests                 |                 204 |              204 |          0 |
| Failed tests                 |                   0 |                0 |          0 |
| Skipped tests                |                   0 |                0 |          0 |

Post-correction stability rerun:

| Run              | Passed | Failed | Duration | Result |
| ---------------- | -----: | -----: | -------: | ------ |
| Full run 1       |    204 |      0 |   4.70 s | PASS   |
| Full run 2       |    204 |      0 |   5.88 s | PASS   |
| Full run 3       |    204 |      0 |   6.11 s | PASS   |
| Shuffle seed 42  |    204 |      0 |   5.13 s | PASS   |
| Shuffle seed 123 |    204 |      0 |   4.64 s | PASS   |

Coverage remains not measured: no coverage provider is installed. No dependency was added.

## 17. Quality Gates

Final results are recorded after the report was formatted and checked. Commands use `pnpm.cmd` because the PowerShell pnpm shim is blocked by local execution policy.

| ID    | Gate                | Command                                         | Exit code | Result        |
| ----- | ------------------- | ----------------------------------------------- | --------: | ------------- |
| QG-01 | Formatting          | `pnpm.cmd run format:check`                     |         0 | PASS          |
| QG-02 | TypeScript          | `pnpm.cmd run typecheck`                        |         0 | PASS          |
| QG-03 | ESLint              | `pnpm.cmd run lint`                             |         0 | PASS          |
| QG-04 | Automated Tests     | `pnpm.cmd run test`                             |         0 | PASS, 204/204 |
| QG-05 | Production Build    | `pnpm.cmd run build`                            |         0 | PASS          |
| QG-06 | Git Diff Validation | `git diff --check`; `git diff --cached --check` |     0 / 0 | PASS          |

## 18. Technical Debt and Limitations

### Findings and Remediation

| ID     | Severity | Finding                                                                               | Root cause                                                                                                | Remediation                                                                                                    | Evidence                                                                                        | Status   |
| ------ | -------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------- |
| PA-F01 | P2       | QueryClient garbage-collection time evaluated to 3,005,000 ms instead of five minutes | `5 * 60_1000` multiplies by 601,000 because the numeric separator does not create a second multiplication | Changed to `5 * 60_000`; reran full suite, three full stability runs, two shuffled runs, and all quality gates | Prior tracked expression was `5 * 60 * 1000`; final expression is 300,000 ms; all checks passed | RESOLVED |

| ID    | Description                                                          | Priority      | Blocking | Evidence / boundary                                                        | Future action                                                          | Status   |
| ----- | -------------------------------------------------------------------- | ------------- | -------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------- | -------- |
| TD-01 | Numerical coverage not measured                                      | P3            | No       | Provider absent; behavioral tests available                                | Add an approved provider in a future scoped task                       | Accepted |
| TD-02 | Actual QueryClient retry execution not separately integration-tested | P2            | No       | Decision function and QueryProvider config tested                          | Add deterministic execution coverage if retry behavior becomes a focus | Accepted |
| TD-03 | Live HTTP transport cancellation not tested                          | P3            | No       | Signal forwarding and abort-aware mock tested                              | Verify transport behavior in an appropriate environment                | Accepted |
| TD-04 | Stability passes cannot guarantee no future flakiness                | Informational | No       | 3 full + 2 shuffled passes                                                 | Keep stability runs in regression workflow                             | Accepted |
| TD-05 | Codex network is restricted; user API and schema checks passed       | P2            | No       | User-provided successful verifier at 2026-12-24T09:55:44.831Z; exit code 0 | Historical Codex failures remain contextual only                       | Resolved |

## 19. Files Changed

Phase 2.13 changes:

- `src/providers/QueryProvider.tsx` — corrected the five-minute `gcTime` expression.
- `README.md` — replaced stale Phase 2 pending status with technical-complete and ready-for-sign-off status.
- `docs/api-survey.md` — marked all 13 Phase 2 steps complete; corrected claims that types/schemas remained unimplemented.
- `docs/data-layer-testing.md` — recorded the user's confirmed Phase 2.12 Knowledge Check result as a historical fact.
- `docs/postman/mini-ecommerce.postman_environment.json` — populated `base_url` with DummyJSON URL.
- `docs/phase-2-final-report.md` — this report.

`scripts/verify-live-api.mjs` is a new standalone Zod/API verifier using only Node and existing dependencies; it is not part of Vitest. No test source, package manifest, or lockfile was changed. Pre-existing uncommitted Phase 2 data-layer source/tests and deleted `.gitkeep` placeholders were preserved.

## 20. Acceptance Criteria

| ID    | Criterion                                      | Status | Evidence                                                                                        |
| ----- | ---------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------- |
| AC-01 | Correct repository verified                    | PASS   | Workspace path and Mini E-Commerce files inspected                                              |
| AC-02 | Current branch verified                        | PASS   | `develop`, HEAD `c18120d61af45ea8e151d50e05cd8258ccb0f3cf`                                      |
| AC-03 | Node.js and pnpm execution verified            | PASS   | Node v26.13.1; pnpm.cmd 12.23.0; Vitest CLI works                                               |
| AC-04 | Required scripts verified                      | PASS   | `package.json` scripts inspected and gates run                                                  |
| AC-05 | No unexplained out-of-scope changes introduced | PASS   | Closure script and documentation changes are listed in section 19; prior Phase 2 work preserved |
| AC-06 | Product listing API verified                   | PASS   | User-provided API-01: HTTP 200, JSON and assertions PASS (767 ms); section 15                   |
| AC-07 | Product detail API verified                    | PASS   | User-provided API-02: HTTP 200, ID 1 and JSON content type PASS (80 ms); section 15             |
| AC-08 | Product search API verified                    | PASS   | User-provided API-03: HTTP 200, JSON and assertions PASS (630 ms); section 15                   |
| AC-09 | Category listing API verified                  | PASS   | User-provided API-04: HTTP 200, JSON and assertions PASS (266 ms); section 15                   |
| AC-10 | Category filtering API verified                | PASS   | User-provided API-05: HTTP 200, JSON and assertions PASS (584 ms); section 15                   |
| AC-11 | Product sorting API verified                   | PASS   | User-provided API-06: HTTP 200, JSON and ordering assertion PASS (273 ms); section 15           |
| AC-12 | Pagination metadata verified live              | PASS   | User-reported listing and sorting assertions PASS; section 15                                   |
| AC-13 | Expected HTTP 404 verified                     | PASS   | User-reported missing product returned expected 404; section 15                                 |
| AC-14 | Separation of concerns verified                | PASS   | Source dependency review in §7                                                                  |
| AC-15 | Strict TypeScript config verified              | PASS   | `tsconfig.app.json` inspected; typecheck passed                                                 |
| AC-16 | Product types consistent                       | PASS   | Types inferred from product schemas; schema tests/typecheck passed                              |
| AC-17 | Category types consistent                      | PASS   | Types inferred from category schemas; tests/typecheck passed                                    |
| AC-18 | Product schema verified                        | PASS   | Product schema unit suite passed                                                                |
| AC-19 | Category schema verified                       | PASS   | Category schema unit suite passed                                                               |
| AC-20 | Runtime response validation verified           | PASS   | User-provided live Zod verification: six payloads PASS, zero issues; section 15                 |
| AC-21 | No unexplained type safety bypass              | PASS   | Scoped source search and contextual review; §8                                                  |
| AC-22 | Base URL verified                              | PASS   | env constant and Axios test; Postman base URL corrected                                         |
| AC-23 | Axios config verified                          | PASS   | Client configuration/interceptor unit tests                                                     |
| AC-24 | ApiError contract verified                     | PASS   | ApiError unit suite                                                                             |
| AC-25 | HTTP error handling verified                   | PASS   | Normalization and service propagation tests                                                     |
| AC-26 | Network and timeout handling verified          | PASS   | ApiError unit suite                                                                             |
| AC-27 | Product Service accepted                       | PASS   | Service unit tests and user-provided API operations PASS                                        |
| AC-28 | Category Service accepted                      | PASS   | Service unit tests and user-provided category API operations PASS                               |
| AC-29 | Pagination and sorting verified                | PASS   | Normalization, service parameter, schema and query-key tests                                    |
| AC-30 | AbortSignal forwarding verified                | PASS   | Service/client unit and hook integration tests                                                  |
| AC-31 | QueryProvider config verified                  | PASS   | Source inspected; gcTime corrected and gates passed                                             |
| AC-32 | Query Key Factory consistency verified         | PASS   | Query-key unit suite and cache integration evidence                                             |
| AC-33 | useProducts accepted                           | PASS   | Query integration tests                                                                         |
| AC-34 | useProduct accepted                            | PASS   | Query integration tests                                                                         |
| AC-35 | useSearchProducts accepted                     | PASS   | Query integration tests                                                                         |
| AC-36 | useProductsByCategory accepted                 | PASS   | Query integration tests                                                                         |
| AC-37 | useCategories accepted                         | PASS   | Query integration tests                                                                         |
| AC-38 | Cache isolation verified                       | PASS   | Isolated clients, query-key tests, integration cache behavior                                   |
| AC-39 | Conditional fetching verified                  | PASS   | Invalid ID and blank input integration cases                                                    |
| AC-40 | Retry policy verified within boundary          | PASS   | Decision tests/config; execution limitation disclosed                                           |
| AC-41 | Historical baseline verified                   | PASS   | Current 12-file, 204-test baseline matches                                                      |
| AC-42 | Unit tests pass                                | PASS   | 180 tests passed                                                                                |
| AC-43 | Integration tests pass                         | PASS   | 24 integration tests passed                                                                     |
| AC-44 | No hidden/skipped tests                        | PASS   | Search found no `.only`, `.skip`, `.todo`                                                       |
| AC-45 | Test isolation verified                        | PASS   | Fresh QueryClient and setup cleanup reviewed                                                    |
| AC-46 | Stability evidence recorded                    | PASS   | New post-fix 3 full and 2 shuffled runs, §16                                                    |
| AC-47 | README accurate                                | PASS   | Updated project status and next phase condition                                                 |
| AC-48 | API Survey complete/current                    | PASS   | Corrected later-phase status and old implementation claims                                      |
| AC-49 | Postman assets complete                        | PASS   | JSON reviewed; `base_url` now populated                                                         |
| AC-50 | Data Layer Testing Report complete             | PASS   | `docs/data-layer-testing.md`; historical evidence retained                                      |
| AC-51 | Phase 2 Final Report complete                  | PASS   | This document                                                                                   |
| AC-52 | Formatting passes                              | PASS   | QG-01 exit 0                                                                                    |
| AC-53 | TypeScript checking passes                     | PASS   | QG-02 exit 0                                                                                    |
| AC-54 | ESLint passes                                  | PASS   | QG-03 exit 0                                                                                    |
| AC-55 | Automated tests pass                           | PASS   | QG-04 204/204                                                                                   |
| AC-56 | Production build passes                        | PASS   | QG-05 exit 0                                                                                    |
| AC-57 | Git diff validation passes                     | PASS   | QG-06 both diff checks exit 0                                                                   |
| AC-58 | Debt and limitations documented                | PASS   | TD-01 to TD-05 in §18                                                                           |
| AC-59 | No unresolved blocking findings remain         | PASS   | PA-F01 resolved; TD-05 resolved; no unresolved code finding remains                             |
| AC-60 | Git changes reviewed/explained/managed         | PASS   | §19 and §24; no stage/commit/push performed                                                     |

**Acceptance totals: PASS 60/60, FAIL 0/60, BLOCKED 0/60, NOT APPLICABLE 0/60.**

## 21. Knowledge Check

**Phase 2 Final Knowledge Check: 20/20 PASS (user-confirmed self-assessment).** The separate Phase 2.12 Knowledge Check also remains accepted at 15/15 PASS.

1. **What is the responsibility of the Data Layer in frontend architecture?** Encapsulate API communication, validation, typed data access, errors, and server-state integration.
2. **Why separate HTTP Client and Service Layer?** The client centralizes transport policy; services express domain operations and validate their responses.
3. **What is the purpose of Axios interceptors?** Apply shared request/response behavior such as centralized error normalization.
4. **Difference between TypeScript and Zod?** TypeScript checks static code; Zod validates values at runtime.
5. **Why not trust external API JSON directly?** Its shape can be missing, malformed, or changed despite compile-time declarations.
6. **Benefits of a consistent ApiError contract?** Consumers can inspect predictable kinds/statuses and handle errors consistently.
7. **Server State versus Client State?** Server state is remote, asynchronous and cacheable; client state is local interaction/application state.
8. **What problems does TanStack Query solve?** Fetch lifecycle, caching, deduplication, invalidation, retries, and query state.
9. **Why not duplicate Server State in Zustand?** Duplicate sources can become stale or inconsistent and repeat cache behavior.
10. **Benefits of Query Key Factory?** Consistent identities, parameter normalization, cache separation, and easier invalidation.
11. **What if different queries share the same Query Key?** TanStack Query treats them as the same cache identity and can reuse/overwrite the same data.
12. **staleTime versus gcTime?** staleTime controls when cached data is considered stale; gcTime controls how long inactive data remains cached.
13. **Purpose of `enabled`?** Gate automatic execution until required inputs or conditions are valid.
14. **Why normalize search keywords?** Equivalent input forms should use consistent request and cache identities.
15. **Why distinguish retryable errors?** Transient failures may recover; permanent/validation/cancellation errors generally should not repeat.
16. **How does AbortSignal propagate?** Query supplies it to the query function, the hook passes it to the service, and the service passes it in Axios config.
17. **API Smoke Testing versus Unit Testing?** Smoke testing checks a live deployed API boundary; unit tests isolate code with controlled inputs/mocks.
18. **Why doesn't 204/204 prove defect-free software?** Tests cover selected cases and cannot prove all behavior or code paths correct.
19. **Purpose of Requirements Traceability Matrix?** Connect each requirement to implementation and verification evidence.
20. **When is Phase 2 officially complete?** After technical acceptance, all required API/quality criteria, and the user's final 20/20 Knowledge Check and acceptance.

## 22. Definition of Done

Repository, source, tests, docs, and quality gates were inspected and completed. User-provided live API smoke and Zod schema evidence passes all required operations; both Knowledge Checks are confirmed complete. The Phase 2 technical Definition of Done is met, and official sign-off is ready for the user.

## 23. Readiness for Phase 3

The data layer exposes typed product and category data, listing/detail/search/category hooks, pagination/sorting parameters, loading/error query state, normalized errors, cache management, retry policy, and signal propagation. Local tests, quality gates, user-provided live smoke checks, and live schema verification pass. Phase 3 readiness is **READY**, with official Phase 2 sign-off remaining a separate user action. No Phase 3 feature was implemented.

## 24. Final Conclusion

```text
Phase 2.13 Technical Acceptance: PASS

Implementation Steps: 13 / 13
Requirements Traceability: 20 / 20 PASS
Live API Smoke Testing: 6 / 6 PASS (user-provided evidence)
Live Zod Schema Validation: 6 / 6 PASS (user-provided evidence)
Negative HTTP 404: PASS (user-provided evidence)
Schema Issues: 0
Automated Tests: 204 / 204
Quality Gates: 6 / 6
Acceptance Criteria: 60 / 60 PASS
Phase 2.12 Knowledge Check: 15 / 15 PASS
Phase 2 Final Knowledge Check: 20 / 20 PASS (user-confirmed self-assessment)
Confirmed Findings: 1
Resolved Findings: 1
Unresolved Blocking Findings: 0
External Blockers: 0
New Dependencies: 0
Architecture Changes: None

Final Documentation: COMPLETED
Phase 2 Technical Progress: 13 / 13 — 100%
Phase 2 Official Acceptance: READY FOR USER SIGN-OFF
Phase 3 Readiness: READY
```

Official Phase 2 completion remains separate from this technical acceptance and awaits user sign-off. No Phase 3 work has been started.
