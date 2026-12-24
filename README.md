# Mini E-Commerce

A frontend-only e-commerce application built with React, TypeScript, and Vite, designed to demonstrate modern frontend architecture, API integration, state management, form validation, and automated testing.

## 1. Project Overview

Mini E-Commerce simulates a complete online shopping experience using DummyJSON as a mock API.

The project focuses on frontend development without requiring a custom backend, database, or real payment integration.

## 2. Project Objectives

- Build a scalable and maintainable frontend architecture.
- Integrate external REST APIs.
- Manage server state using TanStack Query.
- Manage global client state using Zustand.
- Implement routing and URL-based product discovery.
- Handle shopping cart persistence using LocalStorage.
- Implement form validation and business rules.
- Build responsive and accessible user interfaces.
- Apply automated testing and code quality practices.

## 3. Features

### Product Discovery

- Product listing
- Product details
- Product search
- Category filtering
- Price sorting
- Pagination
- URL search parameter synchronization
- Loading, error, and empty states

### Shopping Cart

- Add products to cart
- Remove products from cart
- Update product quantities
- Stock validation
- Cart subtotal calculation
- LocalStorage persistence

### Checkout

- Customer information form
- Form validation
- Shipping fee calculation
- Discount coupon application
- Order total calculation
- Simulated order confirmation

### User Experience

- Responsive layout
- Accessible components
- Toast notifications
- Error handling
- Consistent navigation

## 4. Technology Stack

| Category             | Technology            |
| -------------------- | --------------------- |
| Frontend Framework   | React                 |
| Programming Language | TypeScript            |
| Build Tool           | Vite                  |
| Routing              | React Router          |
| Styling              | Tailwind CSS          |
| HTTP Client          | Axios                 |
| Server State         | TanStack Query        |
| Global State         | Zustand               |
| Form Management      | React Hook Form       |
| Schema Validation    | Zod                   |
| Icons                | Lucide React          |
| Notifications        | Sonner                |
| Testing              | Vitest                |
| Component Testing    | React Testing Library |
| DOM Environment      | jsdom                 |
| Linting              | ESLint                |
| Formatting           | Prettier              |
| Package Manager      | pnpm                  |
| Version Control      | Git                   |

## 5. Getting Started

### Prerequisites

- Node.js compatible with the installed Vite version
- pnpm
- Git

### Installation

Install project dependencies:

```bash
pnpm install
```

Create a `.env` file based on `.env.example`.

```env
VITE_API_BASE_URL=https://dummyjson.com
```

### Development

Start the development server:

```bash
pnpm run dev
```

Default development URL:

http://localhost:5173

### Production Build

```bash
pnpm run build
```

Preview the production build:

```bash
pnpm run preview
```

Default preview URL:

http://localhost:4173

## 6. Available Scripts

| Command                 | Description                      |
| ----------------------- | -------------------------------- |
| `pnpm run dev`          | Start development server         |
| `pnpm run build`        | Create production build          |
| `pnpm run preview`      | Preview production build         |
| `pnpm run lint`         | Run ESLint                       |
| `pnpm run typecheck`    | Run TypeScript checks            |
| `pnpm run format`       | Format source files              |
| `pnpm run format:check` | Check source formatting          |
| `pnpm run test`         | Run automated tests              |
| `pnpm run test:watch`   | Run tests in watch mode          |
| `pnpm audit`            | Check dependency vulnerabilities |

## 7. Project Structure

```text
mini-ecommerce/
├── docs/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── common/
│   │   ├── product/
│   │   └── ui/
│   ├── constants/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   ├── providers/
│   ├── routes/
│   ├── schemas/
│   ├── services/
│   ├── stores/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── tests/
│   ├── e2e/
│   ├── integration/
│   ├── unit/
│   └── setup.ts
├── .env.example
├── .gitignore
├── eslint.config.js
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md
```

## 8. Application Routes

| Route                          | Description                 |
| ------------------------------ | --------------------------- |
| `/`                            | Redirect to product listing |
| `/products`                    | Product listing page        |
| `/products/:id`                | Product detail page         |
| `/cart`                        | Shopping cart page          |
| `/checkout`                    | Checkout page               |
| `/order-confirmation/:orderId` | Order confirmation page     |
| `*`                            | Not Found page              |

## 9. API Integration

The application uses DummyJSON as its mock REST API.

Base URL:

https://dummyjson.com

### Planned API Endpoints

| Method | Endpoint                   | Purpose                       |
| ------ | -------------------------- | ----------------------------- |
| GET    | `/products`                | Retrieve products             |
| GET    | `/products/:id`            | Retrieve product details      |
| GET    | `/products/search`         | Search products               |
| GET    | `/products/categories`     | Retrieve categories           |
| GET    | `/products/category/:slug` | Retrieve products by category |
| GET    | `/carts/1`                 | Reference cart data structure |

API documentation:

- https://dummyjson.com/docs/products
- https://dummyjson.com/docs/carts

## 10. Architecture

The application separates responsibilities into the following layers:

- **Pages:** Route-level components.
- **Components:** Reusable UI and feature components.
- **Layouts:** Shared application layouts.
- **Routes:** Application routing configuration.
- **Services:** API communication and data processing.
- **Hooks:** Reusable React logic.
- **Stores:** Global client state management.
- **Schemas:** Runtime and form validation.
- **Types:** TypeScript type definitions.
- **Utils:** Shared utility functions.
- **Providers:** Application-level context and configuration.

TanStack Query will manage server state, while Zustand will manage global client state such as shopping cart data.

## 11. Business Rules

The following business rules are planned for implementation:

- Product quantities must be positive integers.
- Product quantities must not exceed available stock.
- Each product appears only once in the shopping cart.
- Shipping costs $5 for subtotals below $100.
- Shipping is free for subtotals of $100 or more.
- Coupon `JUNIOR10` provides a 10% discount, capped at $20.
- Discounts apply to the product subtotal, excluding shipping.
- Monetary values are displayed with two decimal places.
- Checkout requires a valid, non-empty shopping cart.
- Successful order confirmation clears the shopping cart.

## 12. Development Roadmap

| Phase | Description                       | Status                                          |
| ----- | --------------------------------- | ----------------------------------------------- |
| 1     | Project Initialization            | Completed                                       |
| 2     | API Survey & Data Layer           | Technical acceptance complete; sign-off pending |
| 3     | Layout & UI Components            | Pending                                         |
| 4     | Product Listing                   | Pending                                         |
| 5     | Search, Filter, Sort & Pagination | Pending                                         |
| 6     | Product Detail                    | Pending                                         |
| 7     | Cart & Global State               | Pending                                         |
| 8     | Pricing & Business Rules          | Pending                                         |
| 9     | Checkout & Order Confirmation     | Pending                                         |
| 10    | UI/UX, Responsive & Accessibility | Pending                                         |
| 11    | Final Audit, Testing & Deployment | Pending                                         |
| 12    | Advanced Features                 | Optional                                        |

## 13. Code Quality

The project uses TypeScript, ESLint, Prettier, and automated testing to maintain code quality.

Before committing changes, run:

```bash
pnpm run format:check
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
```

## 14. Project Status

Phase 1 — Project Initialization: Completed.

The application foundation has been successfully implemented
and verified, including project configuration, routing,
shared layouts, application providers, and automated testing.

Phase 2 — API Integration & Data Layer: Technical acceptance is complete, including live Zod schema verification, automated tests, and both user-confirmed Knowledge Checks. Official completion is ready for user sign-off.

Next phase: Phase 3 — Layout & UI Components, after Phase 2 sign-off.

## 15. Disclaimer

This project is intended for educational and demonstration purposes.

All product data is provided by DummyJSON. Orders and checkout operations are simulated. No real payments or financial transactions are processed.
