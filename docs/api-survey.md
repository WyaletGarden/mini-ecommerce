# API Survey — Mini E-Commerce

## A. Overview

### A.1. API Information

- API Provider: DummyJSON
- Base URL: https://dummyjson.com
- Architecture: REST API
- Data Format: JSON
- Protocol: HTTPS
- Authentication: Not required for selected endpoints
- HTTP Client: Axios
- Server State Management: TanStack Query
- Runtime Validation: Zod
- API Testing Tool: Postman

### A.2. Objectives

- Identify APIs required by the application.
- Analyze request parameters and response structures.
- Verify API behavior through Postman.
- Evaluate pagination, searching, filtering, and sorting capabilities.
- Identify error responses and edge cases.
- Define application data models.
- Establish runtime validation requirements.
- Prepare the foundation for the Data Layer.

### A.3. Application Scope

Mini E-Commerce is a frontend-only application.

DummyJSON provides product and category data. Shopping cart management, pricing calculations, checkout, and order confirmation are handled on the client side.

The DummyJSON Cart API is used for reference purposes only.

## B. API Inventory

| ID     | Method | Endpoint                           | Purpose                        | Scope     |
| ------ | ------ | ---------------------------------- | ------------------------------ | --------- |
| API-01 | GET    | `/products?limit=12&skip=0`        | Product listing and pagination | Required  |
| API-02 | GET    | `/products/:id`                    | Product detail                 | Required  |
| API-03 | GET    | `/products/search?q=phone`         | Product search                 | Required  |
| API-04 | GET    | `/products/categories`             | Category listing               | Required  |
| API-05 | GET    | `/products/category/:slug`         | Category filtering             | Required  |
| API-06 | GET    | `/products?sortBy=price&order=asc` | Product sorting                | Required  |
| API-07 | GET    | `/carts/:id`                       | Cart structure reference       | Reference |

### B.1. API Summary

| Metric                  | Value |
| ----------------------- | ----: |
| Total API use cases     |     7 |
| Required API use cases  |     6 |
| Reference API use cases |     1 |
| HTTP methods            |   GET |

API-01 and API-06 use the same endpoint with different query parameters.

### B.2. Feature Mapping

| Feature             | Data Source                          |
| ------------------- | ------------------------------------ |
| Product Listing     | Products API                         |
| Product Detail      | Product Detail API                   |
| Product Search      | Search API                           |
| Category Listing    | Categories API                       |
| Category Filtering  | Category Products API                |
| Product Sorting     | Products API with sorting parameters |
| Pagination          | API pagination parameters            |
| Shopping Cart       | Zustand and LocalStorage             |
| Pricing Calculation | Client-side business logic           |
| Checkout            | Client-side simulation               |
| Order Confirmation  | Client-side simulation               |

## C. API Survey Results

### C.1. Postman Configuration

- Workspace: Mini E-Commerce
- Collection: Mini E-Commerce API
- Environment: Mini E-Commerce - Development
- Authorization: No Auth
- Accept Header: application/json

### C.2. Environment Variables

| Variable       | Value                 |
| -------------- | --------------------- |
| base_url       | https://dummyjson.com |
| product_id     | 1                     |
| category_slug  | smartphones           |
| search_keyword | phone                 |
| page_limit     | 12                    |
| page_skip      | 0                     |
| sort_by        | price                 |
| sort_order     | asc                   |
| cart_id        | 1                     |

### C.3. Main API Survey Results

| ID     | API                      | HTTP Status | Response Format | Response Time | Tests | Result |
| ------ | ------------------------ | ----------- | --------------- | ------------: | ----- | ------ |
| API-01 | Get Products             | 200 OK      | JSON            |        250 ms | 6/6   | PASS   |
| API-02 | Get Product Detail       | 200 OK      | JSON            |         60 ms | 6/6   | PASS   |
| API-03 | Search Products          | 200 OK      | JSON            |        279 ms | 5/5   | PASS   |
| API-04 | Get Categories           | 200 OK      | JSON            |        272 ms | 5/5   | PASS   |
| API-05 | Get Products by Category | 200 OK      | JSON            |        277 ms | 5/5   | PASS   |
| API-06 | Sort Products            | 200 OK      | JSON            |        315 ms | 5/5   | PASS   |
| API-07 | Get Cart                 | 200 OK      | JSON            |        258 ms | 5/5   | PASS   |

### C.4. Survey Summary

| Metric                     | Result |
| -------------------------- | -----: |
| Total API use cases tested |      7 |
| Successful API use cases   |      7 |
| Failed API use cases       |      0 |
| Total automated tests      |     37 |
| Passed automated tests     |     37 |
| Failed automated tests     |      0 |
| API success rate           |   100% |
| Automated test pass rate   |   100% |

### C.5. Response Time Analysis

| Metric                |    Result |
| --------------------- | --------: |
| Minimum response time |     60 ms |
| Maximum response time |    315 ms |
| Average response time | 244.43 ms |
| Fastest API           |    API-02 |
| Slowest API           |    API-06 |

All seven main API use cases returned HTTP 200 and passed their configured Postman tests.

Response times represent individual survey measurements and are not production performance benchmarks.

## D. Advanced Test Cases

### D.1. Advanced Query Results

| ID     | Test Case              | Endpoint                                                | Reported Result                   |
| ------ | ---------------------- | ------------------------------------------------------- | --------------------------------- |
| ADV-01 | Pagination Page 2      | `/products?limit=12&skip=12`                            | Supported                         |
| ADV-02 | Sort ASC + Pagination  | `/products?sortBy=price&order=asc&limit=12&skip=0`      | Supported                         |
| ADV-03 | Sort DESC + Pagination | `/products?sortBy=price&order=desc&limit=12&skip=0`     | Supported                         |
| ADV-04 | Search + Pagination    | `/products/search?q=phone&limit=2&skip=0`               | Supported                         |
| ADV-05 | Search + Sort          | `/products/search?q=phone&sortBy=price&order=asc`       | Supported                         |
| ADV-06 | Category + Pagination  | `/products/category/smartphones?limit=2&skip=0`         | Supported                         |
| ADV-07 | Category + Sort        | `/products/category/smartphones?sortBy=price&order=asc` | Supported                         |
| ADV-08 | Search + Category      | `/products/search?q=phone&category=smartphones`         | Supported — requires confirmation |
| ADV-09 | Category + Search      | `/products/category/smartphones?q=phone`                | Supported — requires confirmation |
| ADV-10 | Get All Products       | `/products?limit=0`                                     | Supported                         |

### D.2. Advanced Query Summary

- Advanced query cases surveyed: 10.
- Cases reported as supported: 10.
- Cases requiring additional confirmation: 2.

The combined search and category filtering cases require additional response-level verification before the Phase 5 query strategy is finalized.

An HTTP 200 response alone does not guarantee that every query parameter has been applied.

### D.3. Pagination Analysis

Pagination uses the following parameters:

| Parameter | Type   | Description                          |
| --------- | ------ | ------------------------------------ |
| limit     | number | Maximum number of products requested |
| skip      | number | Number of products to skip           |

The skip value is calculated using:

```text
skip = (page - 1) * limit
```

The total number of pages is calculated using:

```text
totalPages = Math.ceil(total / pageSize)
```

Example:

| Page | Limit | Skip |
| ---- | ----: | ---: |
| 1    |    12 |    0 |
| 2    |    12 |   12 |
| 3    |    12 |   24 |
| 4    |    12 |   36 |

The application must use the total number of matching products instead of the current products array length when calculating the number of pages.

### D.4. Sorting Analysis

The application supports price-based sorting.

| Sort Option        | sortBy  | order   |
| ------------------ | ------- | ------- |
| Default            | Omitted | Omitted |
| Price: Low to High | price   | asc     |
| Price: High to Low | price   | desc    |

Sorting must be applied to the complete matching product collection before pagination.

### D.5. Search and Category Filtering Analysis

Search requests use the q parameter.

Category filtering requests use a category slug.

The application requires search, category filtering, sorting, and pagination to work together.

The final implementation strategy will be determined after confirming the API's combined query behavior.

Possible strategies:

- Server-side query processing.
- Client-side query processing.
- Hybrid query processing.

Client-side filtering or sorting must not be limited to the current paginated subset when the operation is intended to apply to the entire matching collection.

### D.6. Error and Edge Cases

| ID     | Test Case               | Endpoint                               | Expected Behavior           |
| ------ | ----------------------- | -------------------------------------- | --------------------------- |
| ERR-01 | Product Not Found       | `/products/999999`                     | HTTP 404                    |
| ERR-02 | Invalid Product ID      | `/products/abc`                        | Error response              |
| ERR-03 | Negative Product ID     | `/products/-1`                         | Error response              |
| ERR-04 | Empty Search Result     | `/products/search?q=xyznotfound123`    | Valid empty collection      |
| ERR-05 | Invalid Category        | `/products/category/invalid-category`  | Inspect status and response |
| ERR-06 | Pagination Out of Range | `/products?limit=12&skip=999999`       | Empty collection            |
| ERR-07 | Empty Search Keyword    | `/products/search?q=`                  | Inspect API behavior        |
| ERR-08 | Invalid Limit           | `/products?limit=-1`                   | Inspect API behavior        |
| ERR-09 | Invalid Sort Order      | `/products?sortBy=price&order=invalid` | Inspect API behavior        |

Error and edge case surveying was reported as completed.

Individual HTTP status codes and response bodies should be retained in Postman or supplementary survey evidence.

The expected behaviors above must not be interpreted as independently verified response results.

### D.7. Network and Timeout Analysis

The Data Layer must account for:

- Network errors.
- Request timeouts.
- DNS or connection failures.
- HTTP errors.
- Invalid response structures.
- Request cancellation.

Postman does not fully reproduce browser-specific restrictions such as CORS.

Browser-based API integration must be verified during application development.

## E. Response Structure Analysis

### E.1. Data Models

| Model              | Description                                | Implementation Phase |
| ------------------ | ------------------------------------------ | -------------------- |
| Product            | Product information                        | Phase 2              |
| ProductReview      | Customer review information                | Phase 2              |
| ProductsResponse   | Product collection and pagination metadata | Phase 2              |
| Category           | Product category information               | Phase 2              |
| ProductQueryParams | Product query parameters                   | Phase 2              |
| ApiErrorResponse   | API error response                         | Phase 2              |
| CartItem           | Shopping cart item                         | Phase 7              |
| Cart               | Shopping cart information                  | Phase 7              |
| CheckoutFormData   | Checkout form information                  | Phase 9              |
| Order              | Order information                          | Phase 9              |

The Data Layer will focus on product, category, query, and API error models.

Cart and checkout business models will be implemented in later phases.

### E.2. Product Data Dictionary

| Field               | Type            | Application Requirement | Purpose                  |
| ------------------- | --------------- | ----------------------- | ------------------------ |
| id                  | number          | Required                | Product identifier       |
| title               | string          | Required                | Product name             |
| description         | string          | Required                | Product description      |
| category            | string          | Required                | Category slug            |
| price               | number          | Required                | Product unit price       |
| rating              | number          | Required                | Product rating           |
| stock               | number          | Required                | Available stock          |
| thumbnail           | string          | Required                | Product thumbnail        |
| images              | string[]        | Required                | Product image gallery    |
| brand               | string          | Optional                | Product brand            |
| discountPercentage  | number          | Optional                | API discount information |
| tags                | string[]        | Optional                | Product tags             |
| reviews             | ProductReview[] | Optional                | Customer reviews         |
| availabilityStatus  | string          | Optional                | Availability information |
| sku                 | string          | Optional                | Stock keeping unit       |
| warrantyInformation | string          | Optional                | Warranty information     |
| shippingInformation | string          | Optional                | Shipping information     |
| returnPolicy        | string          | Optional                | Return policy            |

### E.3. Excluded Product Fields

The following API fields are not required by the current application scope.

| Field                | Reason                                     |
| -------------------- | ------------------------------------------ |
| weight               | Product weight is not used                 |
| dimensions           | Product dimensions are not required        |
| minimumOrderQuantity | Application defines its own quantity rules |
| meta                 | API metadata is not required               |

Additional fields may be introduced if future application requirements change.

### E.4. ProductsResponse

The proposed shared response model contains:

| Field    | Type      | Required | Description               |
| -------- | --------- | -------- | ------------------------- |
| products | Product[] | Yes      | Product collection        |
| total    | number    | Yes      | Total matching products   |
| skip     | number    | Yes      | Pagination offset         |
| limit    | number    | Yes      | Pagination limit metadata |

Illustrative response:

```json
{
  "products": [],
  "total": 0,
  "skip": 0,
  "limit": 0
}
```

An empty products array is considered a valid response.

Pagination metadata must be preserved by the Service Layer.

The application must distinguish between the total number of matching products and the number of products returned in the current response.

### E.5. Category

| Field | Type   | Required | Description           |
| ----- | ------ | -------- | --------------------- |
| slug  | string | Yes      | Category identifier   |
| name  | string | Yes      | Category display name |
| url   | string | Yes      | API reference URL     |

Illustrative response:

```json
{
  "slug": "smartphones",
  "name": "Smartphones",
  "url": "https://dummyjson.com/products/category/smartphones"
}
```

The category name is used for display purposes, while the slug is used for filtering and API requests.

Category requests will be constructed using the configured API base URL and category slug instead of directly requesting arbitrary URLs returned by the API.

### E.6. ProductReview

| Field         | Type   | Required | Description                 |
| ------------- | ------ | -------- | --------------------------- |
| rating        | number | Yes      | Customer rating             |
| comment       | string | Yes      | Review content              |
| date          | string | Yes      | Review date                 |
| reviewerName  | string | Yes      | Reviewer name               |
| reviewerEmail | string | Optional | Reviewer email, if retained |

Review dates will be preserved as ISO datetime strings and formatted at the presentation layer.

Reviewer email addresses are not required for public display.

### E.7. ProductQueryParams

ProductQueryParams is an application-defined request model.

| Field  | Type        | Required | Application Default |
| ------ | ----------- | -------- | ------------------- |
| limit  | number      | No       | 12                  |
| skip   | number      | No       | 0                   |
| q      | string      | No       | None                |
| sortBy | price       | No       | None                |
| order  | asc or desc | No       | None                |

Category slugs will be passed separately to the category product service method.

Only query parameters supported by the application and the selected endpoint should be included in API requests.

### E.8. ApiErrorResponse

The expected API error response may contain a message field.

Illustrative response:

```json
{
  "message": "Product not found"
}
```

| Field   | Type   | Description       |
| ------- | ------ | ----------------- |
| message | string | API error message |

Not every failed request returns a JSON response.

The application must safely handle missing, invalid, or unexpected error response bodies.

### E.9. Required, Optional, and Nullable Fields

| Field Classification  | Description           | TypeScript Example       |
| --------------------- | --------------------- | ------------------------ |
| Required              | Must be present       | `title: string`          |
| Optional              | May be absent         | `brand?: string`         |
| Nullable              | May contain null      | `brand: string \| null`  |
| Optional and Nullable | May be absent or null | `brand?: string \| null` |

Optional fields must be validated when present.

Nullable fields must only be allowed when supported by the API contract.

Fields required by application business logic must not be made optional merely to avoid TypeScript errors.

### E.10. Runtime Validation Rules

#### Product Validation

| Field               | Validation Rule                                   |
| ------------------- | ------------------------------------------------- |
| id                  | Positive integer                                  |
| title               | Non-empty string                                  |
| description         | String                                            |
| category            | Non-empty string                                  |
| price               | Finite, non-negative number                       |
| rating              | Number between 0 and 5                            |
| stock               | Non-negative integer                              |
| thumbnail           | Valid HTTP or HTTPS URL                           |
| images              | Array of valid HTTP or HTTPS URLs                 |
| brand               | String when present                               |
| discountPercentage  | Number between 0 and 100 when present             |
| tags                | Array of strings when present                     |
| reviews             | Array of valid ProductReview objects when present |
| availabilityStatus  | String when present                               |
| sku                 | String when present                               |
| warrantyInformation | String when present                               |
| shippingInformation | String when present                               |
| returnPolicy        | String when present                               |

#### ProductsResponse Validation

| Field    | Validation Rule                |
| -------- | ------------------------------ |
| products | Array of valid Product objects |
| total    | Non-negative integer           |
| skip     | Non-negative integer           |
| limit    | Non-negative integer           |

Empty product collections must be accepted.

#### Category Validation

| Field | Validation Rule         |
| ----- | ----------------------- |
| slug  | Non-empty string        |
| name  | Non-empty string        |
| url   | Valid HTTP or HTTPS URL |

#### ProductReview Validation

| Field         | Validation Rule                               |
| ------------- | --------------------------------------------- |
| rating        | Number between 0 and 5                        |
| comment       | String                                        |
| date          | Valid ISO datetime string                     |
| reviewerName  | Non-empty string                              |
| reviewerEmail | Valid email address when present and retained |

#### Query Parameter Validation

| Parameter | Validation Rule         |
| --------- | ----------------------- |
| limit     | Non-negative integer    |
| skip      | Non-negative integer    |
| q         | Trimmed string          |
| sortBy    | Supported sorting field |
| order     | asc or desc             |

A limit of zero is reserved for API requests that intentionally retrieve all matching products.

Invalid query parameters must not be forwarded without appropriate handling.

### E.11. Response Model Mapping

| API    | Response Model      |
| ------ | ------------------- |
| API-01 | ProductsResponse    |
| API-02 | Product             |
| API-03 | ProductsResponse    |
| API-04 | Category[]          |
| API-05 | ProductsResponse    |
| API-06 | ProductsResponse    |
| API-07 | Cart Reference Only |

### E.12. TypeScript and Runtime Validation

TypeScript provides compile-time type safety but does not automatically validate external JSON responses.

Zod will be used to validate API responses at runtime.

The application will initially define TypeScript models during Step 2.4.

After runtime validation is implemented, response types should preferably be inferred from Zod schemas using `z.infer`.

This approach reduces duplicated model definitions and prevents inconsistencies between compile-time types and runtime validation.

## F. Error Handling Analysis

### F.1. Error Classification

| Error Type           | HTTP Status             | Description             |
| -------------------- | ----------------------- | ----------------------- |
| Bad Request          | 400                     | Invalid request         |
| Unauthorized         | 401                     | Authentication required |
| Forbidden            | 403                     | Access denied           |
| Not Found            | 404                     | Resource not found      |
| Rate Limited         | 429                     | Too many requests       |
| Server Error         | 500–599                 | Server-side failure     |
| Network Error        | N/A                     | Connection failure      |
| Timeout              | N/A                     | Request timeout         |
| Validation Error     | May occur with HTTP 200 | Invalid response data   |
| Request Cancellation | N/A                     | Cancelled request       |

### F.2. Standardized API Error

The Data Layer will normalize API errors into a consistent application error structure.

Proposed error attributes:

| Field   | Type                 | Description                   |
| ------- | -------------------- | ----------------------------- |
| message | string               | Error message                 |
| status  | number or undefined  | HTTP status when available    |
| kind    | String literal union | Error classification          |
| cause   | unknown              | Original error when available |

The final error model will be implemented during Step 2.6.

### F.3. Error State and Empty State

| Scenario                                 | Classification   |
| ---------------------------------------- | ---------------- |
| HTTP 200 with valid products             | Success          |
| HTTP 200 with an empty products array    | Empty State      |
| HTTP 200 with invalid response structure | Validation Error |
| HTTP 404 for a product detail request    | Not Found        |
| HTTP 500                                 | Error State      |
| Network failure                          | Error State      |
| Request timeout                          | Error State      |
| Cancelled request                        | Cancellation     |

A successful HTTP response does not guarantee valid application data.

Empty product collections must not be treated as API errors.

Request cancellation must not be treated as a user-facing error.

### F.4. Error Handling Requirements

- Centralize HTTP error handling.
- Safely inspect unknown error response bodies.
- Preserve HTTP status codes when available.
- Distinguish HTTP errors from network errors.
- Distinguish timeout errors from request cancellation.
- Detect invalid API response structures.
- Provide consistent error information to TanStack Query.
- Support appropriate retry behavior.
- Avoid exposing unnecessary technical details to end users.

## G. Technical Decisions

### G.1. Data Layer Architecture

The application will use the following logical architecture:

```text
Pages and UI Components
          |
          v
Custom Query Hooks
          |
          v
TanStack Query
          |
          v
Service Layer
          |
          v
Axios Instance
          |
          v
DummyJSON API
```

Runtime response validation will be performed within the Data Layer before validated data is returned to application consumers.

### G.2. Technology Decisions

| Concern                       | Decision                   |
| ----------------------------- | -------------------------- |
| HTTP Communication            | Axios                      |
| Server State Management       | TanStack Query             |
| Compile-time Type Safety      | TypeScript                 |
| Runtime Validation            | Zod                        |
| Client Global State           | Zustand                    |
| Cart Persistence              | LocalStorage               |
| API Testing                   | Postman                    |
| Automated Application Testing | Vitest and Testing Library |

### G.3. Service Layer Scope

Proposed Product Service methods:

| Method                | Responsibility                |
| --------------------- | ----------------------------- |
| getProducts           | Retrieve product collections  |
| getProductById        | Retrieve a single product     |
| searchProducts        | Search products by keyword    |
| getProductsByCategory | Retrieve products by category |

Proposed Category Service methods:

| Method        | Responsibility                |
| ------------- | ----------------------------- |
| getCategories | Retrieve category collections |

Sorting and pagination will be handled through query parameters rather than separate service methods.

### G.4. Data Management Decisions

- Use Axios as the shared HTTP client.
- Configure the API base URL through environment variables.
- Use TanStack Query for server state management.
- Use TypeScript for compile-time type safety.
- Use Zod for runtime response validation.
- Prefer schema-inferred response types after runtime validation is implemented.
- Reuse ProductsResponse across compatible product collection endpoints.
- Use category slugs to construct category API requests.
- Preserve pagination metadata.
- Keep API response models separate from cart and checkout business models.
- Support request cancellation through AbortSignal.
- Keep HTTP communication logic outside UI components.
- Verify combined search and category filtering before finalizing the Phase 5 query strategy.

### G.5. Business Rules

The application defines its own shopping cart and pricing rules.

| Rule                 | Description                               |
| -------------------- | ----------------------------------------- |
| Unit Price           | Use the product price returned by the API |
| Minimum Quantity     | 1                                         |
| Maximum Quantity     | Available product stock                   |
| Quantity Type        | Positive integer                          |
| Shipping Fee         | $5 when subtotal is below $100            |
| Free Shipping        | Subtotal greater than or equal to $100    |
| Coupon Code          | JUNIOR10                                  |
| Coupon Discount      | 10% of subtotal                           |
| Maximum Discount     | $20                                       |
| Discount Scope       | Product subtotal, excluding shipping      |
| Checkout Eligibility | Cart must be non-empty and valid          |
| Cart Persistence     | LocalStorage                              |
| Order Processing     | Client-side simulation                    |

Pricing formulas:

```text
subtotal = sum(unitPrice * quantity)

discount = min(subtotal * 0.10, 20)
           when JUNIOR10 is applied

shipping = 0 when subtotal >= 100
           otherwise 5

total = subtotal - discount + shipping
```

Monetary values must be calculated consistently and displayed with two decimal places.

### G.6. API Data and Business Rules Separation

| API Field            | Application Decision                                         |
| -------------------- | ------------------------------------------------------------ |
| price                | Use as the product unit price                                |
| stock                | Use as the maximum available quantity                        |
| discountPercentage   | Do not automatically apply to cart totals                    |
| minimumOrderQuantity | Do not use; application minimum is 1                         |
| shippingInformation  | Do not use to calculate shipping fees                        |
| discountedTotal      | Do not use to calculate application totals                   |
| availabilityStatus   | Reference information; stock determines purchase eligibility |

The DummyJSON Cart API must not be used for application cart persistence or pricing calculations.

## H. References

### H.1. API Documentation

- https://dummyjson.com/docs
- https://dummyjson.com/docs/products
- https://dummyjson.com/docs/carts

### H.2. Technical Documentation

- https://axios-http.com/docs/intro
- https://tanstack.com/query/latest/docs/framework/react/overview
- https://www.typescriptlang.org/docs/
- https://zod.dev/
- https://learning.postman.com/docs/introduction/overview/

## I. Survey Status

### I.1. Acceptance Summary

| Step | Description                 | Acceptance Criteria | Result |
| ---- | --------------------------- | ------------------- | ------ |
| 2.1  | API Scope Definition        | 12/12               | PASS   |
| 2.2  | API Survey with Postman     | 25/25               | PASS   |
| 2.3  | Response Structure Analysis | 16/16               | PASS   |

### I.2. Verification Summary

| Verification               | Result         |
| -------------------------- | -------------- |
| Main API Survey            | 7/7 PASS       |
| Automated API Tests        | 37/37 PASS     |
| Advanced Query Survey      | 10/10 surveyed |
| Error and Edge Case Survey | Completed      |
| Data Model Analysis        | Completed      |
| Runtime Validation Design  | Completed      |
| Business Rules Analysis    | Completed      |
| API Survey Documentation   | Updated        |

### I.3. Known Limitations and Follow-up Items

- Combined search and category filtering requires additional response-level confirmation before Phase 5.
- Individual error and edge case response details should be retained as supplementary evidence.
- Response time measurements are not production performance benchmarks.
- Browser-specific API behavior must be verified during application integration.
- TypeScript types and Zod schemas were implemented and verified during later Phase 2 steps; see the data layer testing report and final Phase 2 report.
- The implemented optional field definitions follow the runtime schemas and should be changed only with contract evidence.
- Cart and checkout APIs are outside the current implementation scope.

These notes were recorded during the initial survey. Later Phase 2 implementation and verification status is summarized in §I.4 and the final Phase 2 report.

### I.4. Phase 2 Progress

| Step | Description                        | Status      |
| ---- | ---------------------------------- | ----------- |
| 2.1  | API Scope Definition               | PASS        |
| 2.2  | API Survey with Postman            | PASS        |
| 2.3  | Response Structure Analysis        | PASS        |
| 2.4  | TypeScript Type Definitions        | PASS        |
| 2.5  | Axios Instance                     | PASS        |
| 2.6  | API Error Handling                 | PASS        |
| 2.7  | Product Service                    | PASS        |
| 2.8  | Category Service                   | PASS        |
| 2.9  | Runtime Data Validation            | PASS        |
| 2.10 | TanStack Query Keys                | PASS        |
| 2.11 | Custom Query Hooks                 | PASS        |
| 2.12 | Data Layer Testing                 | PASS        |
| 2.13 | Phase Acceptance and Documentation | IN PROGRESS |

### I.5. Final Survey Status

**API Survey: COMPLETED**

**Response Structure Analysis: ACCEPTED**

**Phase 2 Progress: 13/13 steps completed (100%)**

**Status: Technical Data Layer acceptance is complete, including user-reported live API smoke tests, live Zod schema validation, and both Knowledge Checks. Official Phase 2 completion is ready for user sign-off.**
