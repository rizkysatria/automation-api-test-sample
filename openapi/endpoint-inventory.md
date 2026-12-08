# OpenAPI Endpoint Inventory

## Source
- Specification: [QA Automation Labs — API Playground](https://api.qaautomationlabs.com/#explorer)
- OpenAPI file: https://api.qaautomationlabs.com/v1/openapi.json (OpenAPI 3.0.3)
- YAML: https://api.qaautomationlabs.com/v1/openapi.yaml
- Base URL (server): https://api.qaautomationlabs.com/v1
- Total paths: 65
- Total documented operations (endpoints): 140
- Tags (domains): 19

> **Note on scope:** The task brief mentioned "18 API domains and 120 documented endpoints." The
> official OpenAPI specification actually declares **19 tags (domains)** and **140 documented
> operations**. This framework is built against the *actual* specification and covers every
> declared endpoint. The discrepancy is documented here rather than forcing the data to match the brief.

## Endpoint Inventory by Domain

### Users (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/users` | List users |
| `POST` | `/users` | Create a User |
| `GET` | `/users/{id}` | Get a User |
| `PUT` | `/users/{id}` | Replace a User |
| `PATCH` | `/users/{id}` | Update a User |
| `DELETE` | `/users/{id}` | Delete a User |
| `POST` | `/users/bulk` | Bulk create users |
| `DELETE` | `/users/bulk` | Bulk delete users |

### Products (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/products` | List products |
| `POST` | `/products` | Create a Product |
| `GET` | `/products/{id}` | Get a Product |
| `PUT` | `/products/{id}` | Replace a Product |
| `PATCH` | `/products/{id}` | Update a Product |
| `DELETE` | `/products/{id}` | Delete a Product |
| `POST` | `/products/bulk` | Bulk create products |
| `DELETE` | `/products/bulk` | Bulk delete products |

### Orders (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/orders` | List orders |
| `POST` | `/orders` | Create a Order |
| `GET` | `/orders/{id}` | Get a Order |
| `PUT` | `/orders/{id}` | Replace a Order |
| `PATCH` | `/orders/{id}` | Update a Order |
| `DELETE` | `/orders/{id}` | Delete a Order |
| `POST` | `/orders/bulk` | Bulk create orders |
| `DELETE` | `/orders/bulk` | Bulk delete orders |

### Customers (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/customers` | List customers |
| `POST` | `/customers` | Create a Customer |
| `GET` | `/customers/{id}` | Get a Customer |
| `PUT` | `/customers/{id}` | Replace a Customer |
| `PATCH` | `/customers/{id}` | Update a Customer |
| `DELETE` | `/customers/{id}` | Delete a Customer |
| `POST` | `/customers/bulk` | Bulk create customers |
| `DELETE` | `/customers/bulk` | Bulk delete customers |

### Employees (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/employees` | List employees |
| `POST` | `/employees` | Create a Employee |
| `GET` | `/employees/{id}` | Get a Employee |
| `PUT` | `/employees/{id}` | Replace a Employee |
| `PATCH` | `/employees/{id}` | Update a Employee |
| `DELETE` | `/employees/{id}` | Delete a Employee |
| `POST` | `/employees/bulk` | Bulk create employees |
| `DELETE` | `/employees/bulk` | Bulk delete employees |

### Payments (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/payments` | List payments |
| `POST` | `/payments` | Create a Payment |
| `GET` | `/payments/{id}` | Get a Payment |
| `PUT` | `/payments/{id}` | Replace a Payment |
| `PATCH` | `/payments/{id}` | Update a Payment |
| `DELETE` | `/payments/{id}` | Delete a Payment |
| `POST` | `/payments/bulk` | Bulk create payments |
| `DELETE` | `/payments/bulk` | Bulk delete payments |

### Banking (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/accounts` | List accounts |
| `POST` | `/accounts` | Create a Account |
| `GET` | `/accounts/{id}` | Get a Account |
| `PUT` | `/accounts/{id}` | Replace a Account |
| `PATCH` | `/accounts/{id}` | Update a Account |
| `DELETE` | `/accounts/{id}` | Delete a Account |
| `POST` | `/accounts/bulk` | Bulk create accounts |
| `DELETE` | `/accounts/bulk` | Bulk delete accounts |

### Healthcare (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/patients` | List patients |
| `POST` | `/patients` | Create a Patient |
| `GET` | `/patients/{id}` | Get a Patient |
| `PUT` | `/patients/{id}` | Replace a Patient |
| `PATCH` | `/patients/{id}` | Update a Patient |
| `DELETE` | `/patients/{id}` | Delete a Patient |
| `POST` | `/patients/bulk` | Bulk create patients |
| `DELETE` | `/patients/bulk` | Bulk delete patients |

### Airlines (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/flights` | List flights |
| `POST` | `/flights` | Create a Flight |
| `GET` | `/flights/{id}` | Get a Flight |
| `PUT` | `/flights/{id}` | Replace a Flight |
| `PATCH` | `/flights/{id}` | Update a Flight |
| `DELETE` | `/flights/{id}` | Delete a Flight |
| `POST` | `/flights/bulk` | Bulk create flights |
| `DELETE` | `/flights/bulk` | Bulk delete flights |

### Books (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/books` | List books |
| `POST` | `/books` | Create a Book |
| `GET` | `/books/{id}` | Get a Book |
| `PUT` | `/books/{id}` | Replace a Book |
| `PATCH` | `/books/{id}` | Update a Book |
| `DELETE` | `/books/{id}` | Delete a Book |
| `POST` | `/books/bulk` | Bulk create books |
| `DELETE` | `/books/bulk` | Bulk delete books |

### Inventory (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/inventory` | List inventory |
| `POST` | `/inventory` | Create a Inventory |
| `GET` | `/inventory/{id}` | Get a Inventory |
| `PUT` | `/inventory/{id}` | Replace a Inventory |
| `PATCH` | `/inventory/{id}` | Update a Inventory |
| `DELETE` | `/inventory/{id}` | Delete a Inventory |
| `POST` | `/inventory/bulk` | Bulk create inventory |
| `DELETE` | `/inventory/bulk` | Bulk delete inventory |

### Notifications (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/notifications` | List notifications |
| `POST` | `/notifications` | Create a Notification |
| `GET` | `/notifications/{id}` | Get a Notification |
| `PUT` | `/notifications/{id}` | Replace a Notification |
| `PATCH` | `/notifications/{id}` | Update a Notification |
| `DELETE` | `/notifications/{id}` | Delete a Notification |
| `POST` | `/notifications/bulk` | Bulk create notifications |
| `DELETE` | `/notifications/bulk` | Bulk delete notifications |

### Shopping Cart (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/carts` | List carts |
| `POST` | `/carts` | Create a Cart |
| `GET` | `/carts/{id}` | Get a Cart |
| `PUT` | `/carts/{id}` | Replace a Cart |
| `PATCH` | `/carts/{id}` | Update a Cart |
| `DELETE` | `/carts/{id}` | Delete a Cart |
| `POST` | `/carts/bulk` | Bulk create carts |
| `DELETE` | `/carts/bulk` | Bulk delete carts |

### Reports (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/reports` | List reports |
| `POST` | `/reports` | Create a Report |
| `GET` | `/reports/{id}` | Get a Report |
| `PUT` | `/reports/{id}` | Replace a Report |
| `PATCH` | `/reports/{id}` | Update a Report |
| `DELETE` | `/reports/{id}` | Delete a Report |
| `POST` | `/reports/bulk` | Bulk create reports |
| `DELETE` | `/reports/bulk` | Bulk delete reports |

### Webhooks (8 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/webhooks` | List webhooks |
| `POST` | `/webhooks` | Create a Webhook |
| `GET` | `/webhooks/{id}` | Get a Webhook |
| `PUT` | `/webhooks/{id}` | Replace a Webhook |
| `PATCH` | `/webhooks/{id}` | Update a Webhook |
| `DELETE` | `/webhooks/{id}` | Delete a Webhook |
| `POST` | `/webhooks/bulk` | Bulk create webhooks |
| `DELETE` | `/webhooks/bulk` | Bulk delete webhooks |

### Authentication (5 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `POST` | `/auth/login` | Login (qa@demo.io / Password123) |
| `POST` | `/auth/register` | Register a new user |
| `POST` | `/auth/refresh` | Refresh access token |
| `POST` | `/auth/logout` | Logout |
| `GET` | `/auth/me` | Current user (Bearer required) |

### Simulation (11 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/simulate/status/{code}` | Return any HTTP status code |
| `GET` | `/simulate/delay/{seconds}` | Delay the response (max 10s) |
| `GET` | `/simulate/timeout` | Hang 10s to practise timeout handling |
| `GET` | `/simulate/error` | Always 500 |
| `GET` | `/simulate/unstable` | Randomly 200 or 503 (retry practice) |
| `GET` | `/simulate/rate-limit` | Return 429 with Retry-After |
| `GET` | `/simulate/invalid-json` | Return malformed JSON |
| `GET` | `/simulate/empty` | Empty 200 body |
| `GET` | `/simulate/null` | Literal null body |
| `GET` | `/simulate/headers` | Echo your request headers |
| `GET` | `/simulate/echo` | Echo method, headers, query and body |

### Files (2 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `POST` | `/files/upload` | Upload a file (multipart) |
| `GET` | `/files/download/{id}` | Download a sample CSV |

### Utility (2 endpoints)

| Method | Path | Summary |
|--------|------|---------|
| `GET` | `/status` | Health check |
| `GET` | `/stats` | Platform statistics |

