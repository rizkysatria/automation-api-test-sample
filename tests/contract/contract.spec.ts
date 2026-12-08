import { test, expect } from '../../src/fixtures/test-fixtures';
import { assertStatus, assertPaginatedList } from '../../src/assertions';
import { schemaValidator } from '../../src/validation';
import authTokensSchema from '../../src/validation/schemas/auth-tokens.schema.json';
import envelopeSchema from '../../src/validation/schemas/envelope.schema.json';
import genericObjectSchema from '../../src/validation/schemas/generic-object.schema.json';
import { env } from '../../src/config/env';
import { HttpStatus } from '../../src/constants/http-status';

test.describe('Contract tests — response envelope and schema conformance', () => {
  test('POST /auth/login returns JWT conforming to auth-tokens schema', async ({ apiClient }) => {
    const res = await apiClient.post('/auth/login', {
      headers: { 'Content-Type': 'application/json' },
      data: JSON.stringify({ email: env.authEmail, password: env.authPassword }),
    });
    assertStatus(res, HttpStatus.Ok);
    const { valid, errors } = schemaValidator.validate(authTokensSchema, res.data);
    expect(valid, `Auth token schema invalid: ${JSON.stringify(errors)}`).toBe(true);
  });

  test('GET /users list conforms to envelope schema', async ({ apiClient }) => {
    const res = await apiClient.get('/users?limit=2');
    assertStatus(res, HttpStatus.Ok);
    assertPaginatedList(res);
    const { valid, errors } = schemaValidator.validate(envelopeSchema, res.body);
    expect(valid, `Envelope schema invalid: ${JSON.stringify(errors)}`).toBe(true);
  });

  test('GET /products list conforms to envelope schema and product entity schema', async ({ apiClient }) => {
    const res = await apiClient.get('/products?limit=2');
    assertStatus(res, HttpStatus.Ok);
    assertPaginatedList(res);
    const { valid, errors } = schemaValidator.validate(envelopeSchema, res.body);
    expect(valid, `Envelope schema invalid: ${JSON.stringify(errors)}`).toBe(true);
    for (const item of res.data) {
      const { valid: v, errors: e } = schemaValidator.validate(genericObjectSchema, item);
      expect(v, `Entity schema invalid: ${JSON.stringify(e)}`).toBe(true);
    }
  });

  test('GET /status returns envelope with operational status', async ({ apiClient }) => {
    const res = await apiClient.get('/status');
    assertStatus(res, HttpStatus.Ok);
    expect(res.data).toHaveProperty('status', 'operational');
  });
});
