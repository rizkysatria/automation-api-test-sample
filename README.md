# automation-api-test-sample

Reusable TypeScript API automation framework built with **Playwright Test**, **Playwright APIRequestContext**, **AJV + JSON Schema**, and **HTML/JSON reporting** against the [QA Automation Labs API Playground](https://api.qaautomationlabs.com/#explorer).

## Target API

- Explorer: https://api.qaautomationlabs.com/#explorer
- Base URL (verified from the official OpenAPI spec `servers[0].url`): `https://api.qaautomationlabs.com/v1`
- OpenAPI spec: https://api.qaautomationlabs.com/v1/openapi.json
- OpenAPI 3.0.3 — 19 tags (domains), 65 paths, **140 documented operations**

> The task brief cited "18 domains / 120 endpoints"; the live OpenAPI spec declares **19 domains / 140 endpoints**. This framework is built against the actual specification and covers every declared endpoint. See `openapi/endpoint-inventory.md` and `openapi/coverage-mapping.md`.

## Architecture (layered)

| Layer | Responsibility | Location |
|-------|---------------|----------|
| 1. Core API Client | Thin wrapper over Playwright `APIRequestContext`; no domain logic | `src/core/api-client.ts` |
| 2. Domain API Services | `BaseService` + 19 thin domain services (CRUD + bulk + special) | `src/services/` |
| 3. Playwright Fixtures | `apiClient` + `auth` fixtures via `test.extend` | `src/fixtures/test-fixtures.ts` |
| 4. Authentication | JWT login/refresh/logout; Bearer injection; credentials from `.env` | `src/auth/auth-manager.ts` |
| 5. Schema Validation | AJV + JSON Schema, cached compilation | `src/validation/schema-validator.ts` |
| 6. Reusable Assertions | status, schema, pagination, fields, auth tokens | `src/assertions/api-assertions.ts` |
| 7. Test Data Factories | unique, isolated payloads; cleanup registry | `src/test-data/factories/index.ts` |
| 8. Test Specifications | pilot + all 19 domains + negative/contract/resilience/file | `tests/` |
| 9. Logging and Reporting | structured logger; Playwright HTML + JSON reporters | `src/logging/logger.ts` |
| 10. Environment Configuration | base URL from OpenAPI, never hardcoded | `src/config/env.ts` |

## Prerequisites

- Node.js >= 20 (tested with v24)
- npm

## Setup

```bash
# Clone / open the project
cd automation-api-test-sample

# Install dependencies (installs Playwright browsers)
npm install

# Create environment file from the template (review and set credentials)
cp .env.template .env
# Edit .env: API_BASE_URL, AUTH_EMAIL, AUTH_PASSWORD, REQUEST_TIMEOUT_MS
```

> **Never hardcode credentials or tokens.** `AUTH_EMAIL` / `AUTH_PASSWORD` come from `.env` (public demo credentials are shown in `.env.template` as an example). `.env` is gitignored.

The `API_BASE_URL` must not be hardcoded in source. It is resolved from the official OpenAPI spec server URL (`https://api.qaautomationlabs.com/v1`) and overridable via `API_BASE_URL` in `.env`.

## Scripts

| Script | Purpose |
|--------|---------|
| `npm test` | Run all API tests (default reporter: list) |
| `npm run test:pilot` | Pilot suite (Auth, Users, Products) |
| `npm run test:domains` | All 19 domain suites |
| `npm run test:contract` | Contract tests (envelope + schema conformance) |
| `npm run test:negative` | Negative tests (404/401/429/500) |
| `npm run test:file` | File upload/download tests |
| `npm run test:resilience` | Resilience tests (retry/delay/rate-limit/error) |
| `npm run test:all` | Full suite with 2 parallel workers |
| `npm run test:ci` | CI run (HTML + JSON reports) |
| `npm run lint` | TypeScript type check (`tsc --noEmit`) |
| `npm run report:open` | Open the last HTML report |

## Execution examples

```bash
# Type check
npm run lint

# Pilot suite
npm run test:pilot

# All domains
npm run test:domains

# Full suite in parallel (2 workers)
npm run test:all

# CI mode: HTML + JSON reports
npm run test:ci

# View HTML report
npm run report:open
```

## Test categories

- `tests/pilot/` — Auth, Users, Products (Phase 3 pilot)
- `tests/domains/` — all 19 domains (Users, Products, Orders, Customers, Employees, Payments, Banking, Healthcare, Airlines, Books, Inventory, Notifications, Shopping Cart, Reports, Webhooks, Authentication, Simulation, Files, Utility)
- `tests/negative/` — 404 / 401 / 429 / 500 negative cases
- `tests/contract/` — envelope + JSON schema contract conformance
- `tests/resilience/` — retry, delay, rate-limit, error simulation
- `tests/file/` — multipart upload + CSV download

## Reporting

Playwright generates:
- **HTML report**: `playwright-report/` (run `npm run report:open`)
- **JSON report**: `report.json` (CI mode: `npm run test:ci`)

CI runs use `--reporter=html,json`; local runs use `list`.

## Jenkins

A `Jenkinsfile` is provided at the repo root with Checkout → Setup → Lint → Test → Publish Reports stages. Set `API_BASE_URL`, `AUTH_EMAIL`, `AUTH_PASSWORD`, and `CI=true` via Jenkins environment/credentials.

## Mandatory rules compliance

- Base URL not hardcoded — resolved from the OpenAPI spec server URL.
- No Cucumber.
- No duplicated HTTP request logic in specifications (all via Core API Client / domain services).
- No hardcoded credentials or tokens.
- Isolated test data and cleanup registry.
- No automatic retries for state-changing operations.
- Domain services independent; core client free of domain logic.
- Unknown OpenAPI schemas preserved as unresolved (`generic-object.schema.json`).

## Validation performed

- TypeScript compilation (`tsc --noEmit`) — clean
- Static checks — no unused imports/vars
- API connectivity — live calls to `https://api.qaautomationlabs.com/v1`
- Pilot functional tests — Auth, Users, Products pass
- Schema validation — AJV against envelope / user / product / auth-token schemas
- Test isolation — unique payloads per run; cleanup registry
- Parallel execution — 2 workers, all tests pass
- Report generation — HTML + JSON reports produced
