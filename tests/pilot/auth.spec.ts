import { test, expect } from '../../src/fixtures/test-fixtures';
import { assertStatus, assertAuthTokens, assertStatusOneOf } from '../../src/assertions';
import { schemaValidator } from '../../src/validation';
import authTokensSchema from '../../src/validation/schemas/auth-tokens.schema.json';
import { env } from '../../src/config/env';
import { HttpStatus } from '../../src/constants/http-status';

test.describe('Authentication (pilot)', () => {
  test('login with valid demo credentials returns JWT and valid token schema', async ({ apiClient, auth }) => {
    auth.requireAuth();
    // requireAuth() guarantees token exists; type check ensures it's a non-empty string
    expect(auth.token).toBeDefined();
    expect(typeof auth.token, 'auth.token must be a non-empty string').toBe('string');

    const loginRes = await apiClient.post('/auth/login', apiClient.jsonBody({ email: env.authEmail, password: env.authPassword }));
    assertStatus(loginRes, HttpStatus.Ok);
    const { valid, errors } = schemaValidator.validate(authTokensSchema, loginRes.data);
    expect(valid, `Token schema invalid: ${JSON.stringify(errors)}`).toBe(true);
    assertAuthTokens(loginRes.data);
  });

  test('login with invalid credentials returns 401', async ({ apiClient }) => {
    const res = await apiClient.post('/auth/login', apiClient.jsonBody({ email: 'wrong@demo.io', password: 'wrong' }));
    assertStatus(res, HttpStatus.Unauthorized);
  });

  test('GET /auth/me with bearer token returns current user', async ({ apiClient, auth }) => {
    auth.requireAuth();
    const res = await apiClient.get('/auth/me', auth.withAuth());
    assertStatus(res, HttpStatus.Ok);
    expect(res.data).toHaveProperty('email', env.authEmail);
  });

  test('GET /auth/me without bearer token returns 401', async ({ apiClient }) => {
    const res = await apiClient.get('/auth/me'); // no auth headers
    assertStatus(res, HttpStatus.Unauthorized);
  });

  test('POST /auth/logout clears the session', async ({ apiClient, auth }) => {
    auth.requireAuth();
    const res = await apiClient.post('/auth/logout', auth.withAuth());
    assertStatusOneOf(res, [HttpStatus.Ok, HttpStatus.NoContent]);
  });
});