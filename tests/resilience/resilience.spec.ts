import { test, expect } from '../../src/fixtures/test-fixtures';
import { assertStatus } from '../../src/assertions';

test.describe('Resilience tests — simulation endpoints for retry/timeout/rate-limit handling', () => {
  test('GET /simulate/unstable eventually returns 200 (retry practice)', async ({ apiClient }) => {
    let lastStatus: number | undefined;
    let attempts = 0;
    // Retry up to 5 times; do not use automatic test retries for this state-changing read.
    while (attempts < 5) {
      const res = await apiClient.get('/simulate/unstable');
      lastStatus = res.status;
      attempts++;
      if (res.status === 200) break;
    }
    expect(lastStatus, `unstable did not return 200 after ${attempts} attempts`).toBe(200);
  });

  test('GET /simulate/delay/2 completes within the request timeout', async ({ apiClient }) => {
    const start = Date.now();
    const res = await apiClient.get('/simulate/delay/2');
    const elapsed = Date.now() - start;
    assertStatus(res, 200);
    expect(elapsed, 'delayed response should complete within timeout').toBeGreaterThanOrEqual(1500);
  });

  test('GET /simulate/rate-limit returns 429 with a Retry-After header', async ({ apiClient }) => {
    const res = await apiClient.get('/simulate/rate-limit');
    assertStatus(res, 429);
    const retryAfter = res.headers['retry-after'] || res.headers['Retry-After'];
    expect(retryAfter, '429 response should include a Retry-After header').toBeDefined();
  });

  test('GET /simulate/error always returns 500 (circuit-breaker practice)', async ({ apiClient }) => {
    const res = await apiClient.get('/simulate/error');
    assertStatus(res, 500);
  });
});
