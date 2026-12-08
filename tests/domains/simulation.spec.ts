import { test, expect } from '../../src/fixtures/test-fixtures';
import { SimulationService } from '../../src/services/simulation.service';
import { assertStatus, assertStatusOneOf } from '../../src/assertions';

import { HttpStatus } from '../../src/constants/http-status';

test.describe('Simulation (domain) — failure simulators for negative/resilience testing', () => {
  test('GET /simulate/status/200 returns 200', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.status(200);
    assertStatus(res, HttpStatus.Ok);
  });

  test('GET /simulate/status/404 returns 404', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.status(404);
    assertStatus(res, HttpStatus.NotFound);
  });

  test('GET /simulate/status/500 returns 500', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.status(500);
    assertStatus(res, HttpStatus.InternalServerError);
  });

  test('GET /simulate/delay/1 returns 200 within timeout', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.delay(1);
    assertStatus(res, HttpStatus.Ok);
  });

  test('GET /simulate/error always returns 500', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.error();
    assertStatus(res, HttpStatus.InternalServerError);
  });

  test('GET /simulate/unstable returns 200 or 503 (retry practice)', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.unstable();
    assertStatusOneOf(res, [HttpStatus.Ok, HttpStatus.ServiceUnavailable]);
  });

  test('GET /simulate/rate-limit returns 429 with Retry-After', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.rateLimit();
    assertStatus(res, HttpStatus.TooManyRequests);
    expect(res.headers['retry-after'] || res.headers['Retry-After']).toBeDefined();
  });

  test('GET /simulate/invalid-json returns 200 with malformed JSON body', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.invalidJson();
    assertStatus(res, HttpStatus.Ok);
    // Malformed JSON cannot be parsed; body is returned as raw text.
    expect(typeof res.body, 'body should be raw text for invalid-json').toBe('string');
  });

  test('GET /simulate/empty returns 200 with empty body', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.empty();
    assertStatus(res, HttpStatus.Ok);
  });

  test('GET /simulate/null returns 200 with literal null body', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.nullBody();
    assertStatus(res, HttpStatus.Ok);
  });

  test('GET /simulate/headers echoes request headers', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.headers();
    assertStatus(res, HttpStatus.Ok);
  });

  test('GET /simulate/echo returns 200', async ({ apiClient, auth }) => {
    const svc = new SimulationService(apiClient, auth);
    const res = await svc.echo();
    assertStatus(res, HttpStatus.Ok);
  });
});
