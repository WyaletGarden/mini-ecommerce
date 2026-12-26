# Phase 7 — Shopping Cart

**Ready for user acceptance.** The cart connects Product Detail, both header menus and `/cart`. Checkout remains disabled. Pricing rules beyond merchandise subtotal, payment and orders are outside this change.

## State and business rules

- `AppProviders` mounts `CartProvider` under TanStack Query. `useCart` exposes reducer actions, feedback, persistence status and totals. Only successful, validated product query updates refresh snapshots. No polling or extra product requests run on reload.
- Each ID has one title, thumbnail, unit price, stock and quantity. The selector limits additions to remaining stock. The reducer merges whole requests or rejects them, applies relative changes in sequence and removes only by explicit action. Feedback reflects reducer results.
- Positive stock reductions clamp quantity with a notice. Zero stock retains quantity and value, locks quantity controls and displays an availability warning. Missing results and request failures, including 404, leave lines intact. Restored prices and stock are latest-known snapshots without checkout guarantees.
- The badge counts units. USD unit prices round to two decimals using the same Intl rounding as `formatPrice`. Line multiplication and subtotal accumulation use integer cents.
- `mini-ecommerce-cart` stores only version 1 and items. Strict Mode initialization reads without writing. Zod rejects invalid rows. In input order, each valid duplicate replaces the snapshot and adds to the running quantity, capped at that row's positive stock. Zero stock preserves the accumulated quantity. Recovered, malformed and unsupported data stay protected until the user explicitly replaces the saved cart. Read or write exceptions trigger one persistent warning and memory-only operation.

## Traceability and acceptance criteria

The original assignment and requirements audit were unavailable in the repository and Git history, as earlier reports also noted. IDs below use the supplied Phase 7 brief. Its successful-response rule clarifies the README's older reload guidance. Previous exceptions remain unchanged. No new exceptions.

| P7-AC | Result | Requirement and evidence                                                                                                                                               |
| ----- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01–04 | PASS   | Detail adds, new lines, merging and uniqueness in cart unit and integration tests and smoke 1–3                                                                        |
| 05–07 | PASS   | Invalid quantities, overflow and stockout rejection in reducer tests                                                                                                   |
| 08–12 | PASS   | Relative and absolute quantity changes, bounds, explicit removal and missing IDs in reducer tests and smoke 8–10, 13–14                                                |
| 13–16 | PASS   | Remaining quantity and disabled add in integration tests and smoke 4–5. Query tests cover stock drops and failed refresh. Chrome also verified zero stock after reload |
| 17–19 | PASS   | Totals and rounding tests including $1.005 per unit and smoke 11                                                                                                       |
| 20–22 | PASS   | Both menus, persistence and reload in Strict Mode integration tests and smoke 12, 16–17                                                                                |
| 23–28 | PASS   | Storage tests cover missing, empty, malformed, partial, duplicate, excessive and unsupported data. Explicit replacement tests and smoke 18 verify protection           |
| 29–30 | PASS   | Injected read and write failures preserve further additions and show a warning                                                                                         |
| 31–34 | PASS   | Cart information, controls, empty state and listing navigation in smoke 6–15 and integration tests                                                                     |
| 35–37 | PASS   | Responsive measurements, focus and key activation in smoke 19–20. Named controls, fallback, feedback and disabled states in integration tests and layout review        |
| 38–40 | PASS   | Existing schemas, query keys, shared Button, EmptyState and NovaStore styles. Full regression, live checks, smoke 21–22 and scope review                               |

## Verification on 2026-12-26

- Clean `develop` at `d7f2d9c` passed 316/316 tests in 18 files. Final suite passed **349/349 in 20 files**. New suites are `tests/unit/cart.test.ts` and `tests/integration/cart.test.tsx`. Existing fixtures gained the provider and the Phase 6 disabled-add expectation changed to enabled for available stock.
- **8/8 gates PASS** — `pnpm run typecheck`, `pnpm run lint`, `pnpm run format:check`, `pnpm run test`, `pnpm run build`, `pnpm audit`, `git diff --check` and `git diff --cached --check`. Windows used `pnpm.cmd`. Audit reported no known vulnerabilities.
- `node --experimental-strip-types scripts/verify-live-api.mjs` passed **13/13 required checks** at 08:42 UTC, including both cross-page checks. Optional API-08 remains unsupported. The verifier and dependencies are unchanged.
- **22/22 browser scenarios PASS** in isolated headless Chrome against the production build with intercepted fixture responses. The live API check ran separately.

| Smoke | Observations                                                                                                                                                                                                                                             |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1–7   | Opened cards, added one product twice and another at its limit, verified disabled controls, navigated via header and checked cart lines and image                                                                                                        |
| 8–12  | Quantity changes reached both bounds. Two $2.35 units and two $4 units gave $4.70 on the first line, $12.70 subtotal and badge 4. Reducing the first line to one gave $10.35                                                                             |
| 13–18 | Removed one and then all lines, returned to listing, verified populated reload and badge, and preserved malformed JSON in a temporary profile                                                                                                            |
| 19–22 | Summary beside lines at 1440 px and below at 768, 375 and 320 px with no horizontal overflow. Checked mobile count, Tab focus outline and Enter increment. Listing and detail navigation worked. Only unrelated console error was a missing /favicon.ico |

## Definition of Done

| Items | Result | Evidence                                                                                                                                                                        |
| ----- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1–3   | PASS   | Scope, reducer and shared provider above                                                                                                                                        |
| 4–8   | PASS   | Detail, cart, inventory, calculations, badge and recovery in AC 01–34                                                                                                           |
| 9–11  | PASS   | Regression, gates, live API and browser results above                                                                                                                           |
| 12–14 | PASS   | 40/40 criteria mapped, single phase report and Git review on `feat/phase-7-shopping-cart`. Only cart source, tests, README and this report changed. Nothing staged or committed |

**14/14 complete.** Official acceptance remains with the user.
