import { test } from '../../src/fixtures/test-fixtures';

import { HttpStatus } from '../../src/constants/http-status';
import { assertStatus } from '../../src/assertions';

test.describe('Negative tests', () => {
  test('GET a non-existent user returns 404', async ({ apiClient }) => {
    const res = await apiClient.get('/users/999999999');
    assertStatus(res, HttpStatus.NotFound);
  });

  test('GET a non-existent product returns 404', async ({ apiClient }) => {
    const res = await apiClient.get('/products/999999999');
    assertStatus(res, HttpStatus.NotFound);
  });

  test('POST /auth/login with invalid credentials returns 401', async ({ apiClient }) => {
    const res = await apiClient.post('/auth/login', {
      headers: { 'Content-Type': 'application/json' },
      data: JSON.stringify({ email: 'nope@demo.io', password: 'wrong' }),
    });
    assertStatus(res, HttpStatus.Unauthorized);
  });

  test('GET /auth/me without bearer token returns 401', async ({ apiClient }) => {
    const res = await apiClient.get('/auth/me');
    assertStatus(res, HttpStatus.Unauthorized);
  });

  test('GET /simulate/status/500 returns 500', async ({ apiClient }) => {
    const res = await apiClient.get('/simulate/status/500');
    assertStatus(res, HttpStatus.InternalServerError);
  });

  test('GET /simulate/status/404 returns 404', async ({ apiClient }) => {
    const res = await apiClient.get('/simulate/status/404');
    assertStatus(res, HttpStatus.NotFound);
  });

  test('GET /simulate/status/429 returns 429', async ({ apiClient }) => {
    const res = await apiClient.get('/simulate/status/429');
    assertStatus(res, HttpStatus.TooManyRequests);
  });
});
