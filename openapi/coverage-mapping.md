# Test Coverage Mapping

## Coverage Summary
- Domains in OpenAPI: 19 tags
- Domains with test specifications: 19
- Test specification files: tests/pilot/ + tests/domains/ + tests/{negative,contract,resilience,file}/
- HTTP engine: Playwright APIRequestContext (via Core API Client)
- Schema validation: AJV + JSON Schema
- Reporting: Playwright HTML + JSON reporters

## Domain → Service → Test Spec Mapping

| Domain | Base Path | Service Class | Test Spec | Endpoints Covered |
|--------|-----------|---------------|-----------|-------------------|
| Users | `/users` | `UsersService` | `tests/pilot/users.spec.ts` | 8 |
| Products | `/products` | `ProductsService` | `tests/pilot/products.spec.ts` | 8 |
| Orders | `/orders` | `OrdersService` | `tests/domains/orders.spec.ts` | 8 |
| Customers | `/customers` | `CustomersService` | `tests/domains/customers.spec.ts` | 8 |
| Employees | `/employees` | `EmployeesService` | `tests/domains/employees.spec.ts` | 8 |
| Payments | `/payments` | `PaymentsService` | `tests/domains/payments.spec.ts` | 8 |
| Banking | `/accounts` | `AccountsService` | `tests/domains/banking.spec.ts` | 8 |
| Healthcare | `/patients` | `PatientsService` | `tests/domains/healthcare.spec.ts` | 8 |
| Airlines | `/flights` | `FlightsService` | `tests/domains/airlines.spec.ts` | 8 |
| Books | `/books` | `BooksService` | `tests/domains/books.spec.ts` | 8 |
| Inventory | `/inventory` | `InventoryService` | `tests/domains/inventory.spec.ts` | 8 |
| Notifications | `/notifications` | `NotificationsService` | `tests/domains/notifications.spec.ts` | 8 |
| Shopping Cart | `/carts` | `CartsService` | `tests/domains/shopping-cart.spec.ts` | 8 |
| Reports | `/reports` | `ReportsService` | `tests/domains/reports.spec.ts` | 8 |
| Webhooks | `/webhooks` | `WebhooksService` | `tests/domains/webhooks.spec.ts` | 8 |
| Authentication | `/auth` | `AuthManager` | `tests/pilot/auth.spec.ts` | 5 |
| Simulation | `/simulate/*` | `SimulationService` | `tests/domains/simulation.spec.ts` | 11 |
| Files | `/files/*` | `FilesService` | `tests/domains/files.spec.ts, tests/file/file.spec.ts` | 2 |
| Utility | `/status, /stats` | `UtilityService` | `tests/domains/utility.spec.ts` | 2 |

## Additional Test Suites
- **tests/negative/negative.spec.ts** — 404, 401, 429, 500 negative cases
- **tests/contract/contract.spec.ts** — envelope + JSON schema contract conformance
- **tests/resilience/resilience.spec.ts** — retry, delay, rate-limit, error simulation
- **tests/file/file.spec.ts** — multipart upload + file download

## Cross-Cutting Layers
- Core API Client: src/core/api-client.ts (wraps APIRequestContext, no domain logic)
- Domain Services: src/services/ (BaseService + 19 domain services)
- Authentication: src/auth/auth-manager.ts (JWT login/refresh/logout, never hardcoded credentials)
- Schema Validation: src/validation/schema-validator.ts (AJV), src/validation/schemas/
- Reusable Assertions: src/assertions/api-assertions.ts
- Test Data Factories: src/test-data/factories/index.ts (unique, isolated payloads)
- Environment Config: src/config/env.ts (base URL from OpenAPI, never hardcoded)
- Logging: src/logging/logger.ts
- Fixtures: src/fixtures/test-fixtures.ts (Playwright test.extend fixtures)

## Mandatory Rules Compliance
- Base URL NOT hardcoded — resolved from OpenAPI `servers[0].url` via env `API_BASE_URL`.
- No Cucumber.
- No duplicated HTTP request logic in specs (all via domain services / ApiClient).
- No hardcoded credentials or tokens (AUTH_EMAIL / AUTH_PASSWORD from .env).
- Isolated test data + cleanup registry (src/test-data/factories).
- No automatic retries for state-changing operations.
- Domain services independent (each extends BaseService, no cross-domain deps).
- Core HTTP client free of domain-specific behavior.
- Unknown OpenAPI schemas preserved as unresolved (generic-object.schema.json).
