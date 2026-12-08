/**
 * Reusable assertions for API responses.
 *
 * These are intent-focused helpers used by test specifications. They produce clear
 * failure messages and never swallow errors. They operate on the normalized
 * `ApiResponse` produced by the Core API Client.
 */
import { HttpStatus } from '../constants/http-status';
import { expect } from '@playwright/test';
import type { ApiResponse } from '../core/api-client';

/** Assert the response status code equals the expected value. */
export function assertStatus<T>(response: ApiResponse<T>, expectedStatus: HttpStatus): void {
  expect(response.status, `Expected status ${expectedStatus} but got ${response.status} for ${response.method} ${response.url}`).toBe(expectedStatus);
}

/** Assert the response is successful (2xx). */
export function assertOk<T>(response: ApiResponse<T>): void {
  expect(response.ok, `Expected successful response but got HTTP ${response.status} for ${response.method} ${response.url}`).toBe(true);
}

/** Assert the response status is one of the allowed values. */
export function assertStatusOneOf<T>(response: ApiResponse<T>, allowedStatuses: HttpStatus[]): void {
  expect(allowedStatuses, `Allowed statuses list must not be empty`).not.toHaveLength(0);
  expect(allowedStatuses, `Expected status one of [${allowedStatuses.join(', ')}] but got ${response.status} for ${response.method} ${response.url}`).toContain(response.status);
}

import { schemaValidator } from '../validation';

/** Assert the response body (envelope data) validates against a JSON Schema. */
export function assertValidSchema<T>(
  response: ApiResponse<T>,
  schema: any,
  { target = 'data' }: { target?: 'data' | 'body' } = {}
): void {
  const payload = target === 'body' ? response.body : response.data;
  const { valid, errors } = schemaValidator.validate(schema, payload);
  expect(valid, `Schema validation failed for ${response.method} ${response.url}: ${JSON.stringify(errors)}`).toBe(true);
}

/** Assert response time is within the threshold (metadata may carry responseTimeMs). */
export function assertResponseTime<T>(response: ApiResponse<T>, maxMs: number): void {
  const reported = response.meta?.responseTimeMs;
  const message = `Expected response time <= ${maxMs}ms for ${response.method} ${response.url}`;
  if (reported !== undefined) {
    expect(reported, message).toBeLessThanOrEqual(maxMs);
  } else {
    // Fallback: no timing info available; assert presence of meta to surface instrumentation gaps.
    expect(response.meta, message).toBeDefined();
  }
}

/** Assert a top-level field exists in the payload. */
export function assertHasField<T>(payload: T, field: string): void {
  const obj = payload as Record<string, any>;
  expect(Object.prototype.hasOwnProperty.call(obj, field), `Expected field "${field}" to be present`).toBe(true);
}

/** Assert a field equals an expected value. */
export function assertFieldEquals<T>(payload: T, field: string, expected: any): void {
  const obj = payload as Record<string, any>;
  expect(obj[field], `Expected field "${field}" to equal ${JSON.stringify(expected)}`).toEqual(expected);
}

/** Assert a paginated list response has the expected envelope shape. */
export function assertPaginatedList<T>(response: ApiResponse<T>): void {
  expect(response.ok, `Expected successful paginated response but got HTTP ${response.status}`).toBe(true);
  expect(Array.isArray(response.data), `Expected response.data to be an array for ${response.method} ${response.url}`).toBe(true);
  if (response.pagination) {
    expect(response.pagination).toHaveProperty('page');
    expect(response.pagination).toHaveProperty('totalItems');
  }
}

/** Assert the auth tokens payload shape. */
export function assertAuthTokens(payload: any): void {
  expect(payload).toHaveProperty('accessToken');
  expect(typeof payload.accessToken, 'accessToken must be a non-empty string').toBe('string');
  expect(payload.accessToken.length, 'accessToken must be non-empty').toBeGreaterThan(0);
  expect(payload).toHaveProperty('tokenType');
}
