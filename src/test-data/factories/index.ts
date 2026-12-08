/**
 * Test Data Factories.
 *
 * Generate unique, isolated payloads for write operations. A suffix (TEST_DATA_SUFFIX
 * from .env, default "auto") plus a timestamp/random token is appended to identifying
 * fields so parallel runs and repeated executions do not collide. Write operations on
 * this API do not mutate the shared dataset, but unique data keeps assertions deterministic.
 */

const uniqueToken = (): string =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export interface UserPayload {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  role?: string;
  status?: string;
}

export interface ProductPayload {
  name: string;
  sku: string;
  category: string;
  price: number;
  currency: string;
  stock: number;
  status: string;
}

export interface GenericEntityPayload {
  name: string;
  [key: string]: any;
}

/** Build a unique user creation payload. */
export function buildUser(overrides: Partial<UserPayload> = {}): UserPayload {
  const token = uniqueToken();
  return {
    firstName: `Auto${token}`,
    lastName: 'User',
    username: `auto.user.${token}`,
    email: `auto.user.${token}@qalabs.dev`,
    role: 'viewer',
    status: 'active',
    ...overrides,
  };
}

/** Build a unique product creation payload. */
export function buildProduct(overrides: Partial<ProductPayload> = {}): ProductPayload {
  const token = uniqueToken();
  return {
    name: `Auto Product ${token}`,
    sku: `SKU-AUTO-${token}`,
    category: 'Automation',
    price: 9.99,
    currency: 'USD',
    stock: 10,
    status: 'active',
    ...overrides,
  };
}

/** Build a generic unique entity payload (used across CRUD domains). */
export function buildEntity(overrides: Partial<GenericEntityPayload> = {}): GenericEntityPayload {
  const token = uniqueToken();
  return {
    name: `Auto Entity ${token}`,
    ...overrides,
  };
}

/** Registry of created resource ids for cleanup. Tests register ids here; a global
 * teardown can attempt DELETE for each. Because the API does not persist writes, this
 * is primarily a logical isolation aid. */
export const createdResources: Array<{ domain: string; id: number | string }> = [];

export function registerCreated(domain: string, id: number | string): void {
  createdResources.push({ domain, id });
}

export function clearCreated(): void {
  createdResources.length = 0;
}
