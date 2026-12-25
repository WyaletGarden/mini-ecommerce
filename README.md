# Mini E-Commerce

Frontend-only e-commerce assignment built with React, TypeScript, and DummyJSON. The repository currently contains the Phase 1–3 foundations; the end-to-end shopping flow is not complete.

## Assignment scope

The assignment covers product discovery, product detail, cart, pricing, checkout, order confirmation, responsive/accessibility work, and final integration. No custom backend or real payment processing is planned.

Implemented foundations: API and Data Layer, shared layout, reusable UI and feedback components, product presentation components, and route shells. Product listing is not yet connected to the API; cart and checkout flows are not implemented.

## Technology

React 19, TypeScript, Vite, React Router, Tailwind CSS, Axios, TanStack Query, Zod, Zustand, React Hook Form, Vitest, React Testing Library, ESLint, Prettier, and pnpm. Phase 3 is recorded as **Completed / Accepted with Documented Exceptions**; see the [Phase 3 report](docs/phase-03-layout-ui.md).

## Setup and commands

Requirements: Node.js compatible with the installed Vite version and pnpm.

```bash
pnpm install
pnpm run dev
pnpm run typecheck
pnpm run lint
pnpm run format:check
pnpm run test
pnpm run build
```

Set `VITE_API_BASE_URL=https://dummyjson.com` in `.env` when needed. Vite defaults to `http://localhost:5173`.

## Phase reports

- [Phase 1 — Initialization](docs/phase-01-initialization.md)
- [Phase 2 — API & Data Layer](docs/phase-02-data-layer.md)
- [Phase 3 — Layout & UI Components](docs/phase-03-layout-ui.md)
- Postman collection and environment are under [`docs/postman/`](docs/postman/).

## Roadmap

1. **Phase 1 — Initialization:** completed (repository README records completion; no separate acceptance metrics were recoverable from the empty historical report).
2. **Phase 2 — API & Data Layer:** accepted; details in the Phase 2 report.
3. **Phase 3 — Layout & UI Components:** completed / accepted with documented exceptions.
4. **Phase 4 — Product Listing & API Integration:** connect the typed listing hook and render loading, error, empty, and product states without fake data.
5. **Phase 5 — Search, Filter, Sort & Pagination:** debounce search; synchronize state to URL parameters; support Back/Forward; handle API request races and cancellation.
6. **Phase 6 — Product Detail:** connect the detail endpoint, handle invalid IDs, and define quantity behavior.
7. **Phase 7 — Cart & Global State:** unique cart lines; integer quantities bounded by stock; persist to localStorage; recover corrupted storage and reconcile deleted/unavailable products on reload.
8. **Phase 8 — Pricing & Business Rules:** shipping is $5 when merchandise subtotal is below $100, otherwise free; `JUNIOR10` discounts 10% of merchandise subtotal up to $20 and excludes shipping; total is subtotal minus discount plus shipping. Format money to two decimals and define the rounding policy.
9. **Phase 9 — Checkout & Order Confirmation:** form validation and checkout guards, empty-cart prevention, order ID creation, clear the cart only after successful order placement, and show operation notifications.
10. **Phase 10 — UX, Responsive & Accessibility:** consistent operation feedback and integrated responsive/accessibility review, preserving Phase 3 evidence exceptions accurately.
11. **Phase 11 — Final Integration & Acceptance:** integrated regression, final acceptance, and deployment readiness.

Operation notifications and normalized API errors belong in the phase that owns each operation. Wishlist, demo authentication, and dark mode are optional and outside the required roadmap.

## UI Design References

The UI design references are provided in `docs/design/`:

- `DESIGN.md`: Visual design system and component guidelines.
- `screens/`: Reference screenshots for the main shopping flow.
- `prototypes/`: Static HTML prototypes exported from Stitch.

These references guide UI implementation but do not override
the project requirements, business rules, or architecture.