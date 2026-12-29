# NovaStore — Mini E-Commerce

NovaStore is a frontend e-commerce demo built with React and TypeScript. Browse products from DummyJSON, manage a cart and place a simulated order without a custom backend or payment gateway.

## Screenshots & Demo

[Run NovaStore locally](#getting-started), add an item and try `JUNIOR10` in the cart. Use sample shipping details at checkout.

![NovaStore desktop screenshots showing the catalog, product gallery, cart, shipping form, order review and receipt](docs/design/verification/views-1440.webp)

[Catalog](docs/design/verification/product-list.webp) ·
[Product details](docs/design/verification/product-detail.webp) ·
[Cart](docs/design/verification/cart.webp) ·
[Checkout](docs/design/verification/checkout.webp) ·
[Review](docs/design/verification/review.webp) ·
[Confirmation](docs/design/verification/order-confirmation.webp) ·
[Mobile views](docs/design/verification/views-375.webp)

## Features

- **Catalog** — Search by keyword, filter by category and sort by price. Share the URL to reopen the same filters and page.
- **Products** — Add one unit from a card or open the detail page to browse photos, check ratings and select a quantity within the remaining stock.
- **Cart** — Edit quantities or remove items to recalculate shipping and discounts. `localStorage` keeps items across reloads.
- **Price and stock checks** — The catalog and cart share the latest known product data. Checkout rechecks each item on entry and at confirmation.
- **Checkout** — Validate shipping details and edit them during review. Changes to prices, quantities, titles or images trigger another review.
- **Confirmation** — NovaStore validates the receipt and its unique order ID before clearing the cart.
- **Responsive layout** — Mobile and desktop views include loading skeletons, empty states and retry buttons.

## Tech Stack

| Category             | Technologies                                |
| -------------------- | ------------------------------------------- |
| Frontend             | React 19, TypeScript, React Router          |
| Styling and icons    | Tailwind CSS, Lucide React                  |
| Data fetching        | Axios, TanStack Query, DummyJSON            |
| Cart state           | React Context, `useReducer`, `localStorage` |
| Forms and validation | React Hook Form, Zod                        |
| Testing              | Vitest, Testing Library, jsdom              |
| Development          | Vite, ESLint, Prettier, pnpm                |

## Getting Started

### Prerequisites

Install Git, Node.js and pnpm. The verified Windows setup uses Node.js `26.13.1` and pnpm `12.23.0`. The project declares no minimum versions.

If PowerShell blocks `pnpm.ps1`, substitute `pnpm.cmd` for `pnpm` below.

### Installation

```bash
git clone https://github.com/WyaletGarden/mini-ecommerce.git
cd mini-ecommerce
pnpm install --frozen-lockfile
```

### Environment Setup

Set `VITE_API_BASE_URL` before development, testing or building. If your shell doesn't supply it, create `.env` from `.env.example`. Both commands preserve an existing `.env`.

**macOS or Linux**

```bash
cp -n .env.example .env
```

**Windows PowerShell**

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

### Run the Development Server

```bash
pnpm run dev
```

Open the URL Vite prints, usually [localhost:5173](http://localhost:5173). The root redirects to `/products`. Try `/products?q=phone&category=smartphones&sortBy=price&order=asc` to combine filters.

### Production Build

```bash
pnpm run build
pnpm run preview
```

Vite writes the build to `dist/`. Open the preview URL it prints, usually [localhost:4173](http://localhost:4173). Configure your host to serve `index.html` for client-side routes. Use localhost or HTTPS so the browser can generate order IDs.

## Environment Variables

| Variable            | Description                                | Example                 | Required |
| ------------------- | ------------------------------------------ | ----------------------- | -------- |
| `VITE_API_BASE_URL` | Base URL for product and category requests | `https://dummyjson.com` | Yes      |

The app has no fallback URL. Vite exposes `VITE_*` values to the browser, so keep secrets out of them. Restart the dev server or rebuild after changing the URL.

## Project Structure

```text
mini-ecommerce/
├── docs/           Requirements, design assets and verification reports
├── public/         Fonts and icons
├── scripts/        Live API checks
├── src/
│   ├── assets/     Storefront images
│   ├── components/ Shared controls and shopping UI
│   ├── constants/  Environment and query keys
│   ├── hooks/      Product queries, cart access and checkout
│   ├── layouts/    Shared page layout
│   ├── pages/      Route views
│   ├── providers/  Router, query client and cart state
│   ├── routes/     URL mappings
│   ├── schemas/    Runtime validation
│   ├── services/   API calls, product updates and cart storage
│   ├── types/      TypeScript contracts
│   └── utils/      Filters, cart reducer, pricing and orders
├── tests/          Unit and integration tests
├── .env.example
└── package.json
```

## API Reference

NovaStore reads from the [DummyJSON products API](https://dummyjson.com/docs/products) at `https://dummyjson.com`.

| Method | Endpoint                   | Purpose                                                 |
| ------ | -------------------------- | ------------------------------------------------------- |
| GET    | `/products`                | List products, starting with `limit=12&skip=0`          |
| GET    | `/products/:id`            | Load product details and recheck cart items at checkout |
| GET    | `/products/search`         | Search by keyword, e.g. `q=phone`                       |
| GET    | `/products/categories`     | Populate category filters                               |
| GET    | `/products/category/:slug` | List products in one category                           |

Price sorting uses `sortBy=price` with `order=asc` or `order=desc`. When a search includes a category, NovaStore fetches all matches with `limit=0&skip=0`, then filters, sorts and paginates in the browser.

The [DummyJSON carts API](https://dummyjson.com/docs/carts) is a reference only. NovaStore manages the cart and orders locally.

## Testing & Quality

```bash
pnpm run test          # Run unit and integration tests once
pnpm run typecheck     # Check TypeScript
pnpm run lint          # Run ESLint
pnpm run format:check  # Check formatting with Prettier
pnpm run test:watch    # Watch for changes (Ctrl+C to stop)
```

The dependency audit and live API check require network access. The verifier always targets DummyJSON.

```bash
pnpm audit
node --experimental-strip-types ./scripts/verify-live-api.mjs
```

## Business Rules

- Each product occupies one cart line. Quantities must be positive integers within available stock.
- Shipping costs **$5.00** for subtotals below **$100.00** and is free otherwise. The threshold applies before discounts.
- `JUNIOR10` takes **10%** off merchandise only, capped at **$20.00**. The code is case-sensitive and resets on reload or when the cart empties.
- **Total = subtotal − discount + shipping.** NovaStore rounds USD unit prices to cents before multiplying by quantity. It rounds the discount once, with half cents rounded up.
- Empty carts, unavailable items and invalid shipping details block orders. Checkout requires a name, email, phone number (7–15 digits) and address.

## Documentation

- [Original assignment requirements (Vietnamese)](docs/project-requirements.md)
- [NovaStore Blue design system](docs/design/DESIGN.md)
- [API survey and data contracts](docs/phase-02-data-layer.md)
- [Original assignment compliance audit](docs/assignment-compliance-audit.md)
- [Accepted fixes and final verification](docs/phase-09-2-assignment-compliance-remediation.md)
- [All technical reports](docs/)

## Limitations

- DummyJSON data can change between requests. Simulated orders never reserve stock or charge a customer.
- The cart uses the `mini-ecommerce-cart` storage key without cross-tab synchronization. If storage fails, changes stay in memory. Damaged data requires explicit replacement before checkout.
- Receipts depend on browser history state. A copied confirmation URL alone cannot restore a receipt.
