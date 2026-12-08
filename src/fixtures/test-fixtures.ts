import { test as base, APIRequestContext } from '@playwright/test';
import { ApiClient } from '../core/api-client';
import { AuthManager } from '../auth/auth-manager';
import { env, validateEnv } from '../config/env';
import { log } from '../logging/logger';

export interface ApiFixtures {
  apiClient: ApiClient;
  auth: AuthManager;
}

/**
 * Playwright fixtures for API tests.
 *
 * - `request` is Playwright's built-in (worker-scoped) APIRequestContext HTTP engine.
 * - `apiClient` wraps it in the domain-free Core API Client (worker-scoped).
 * - `auth` logs in once per worker using credentials from .env (never hardcoded) and
 *   injects Bearer tokens on request.
 *
 * Configuration (`env`) is imported directly from src/config; specs that need the base
 * URL can read `env.apiBaseUrl`. This keeps the fixture surface small and avoids
 * scope-typing complications.
 */
export const test = base.extend<ApiFixtures>({
  apiClient: async ({ request }: { request: APIRequestContext }, use) => {
    validateEnv();
    const client = new ApiClient(request, {
      baseURL: env.apiBaseUrl,
      defaultHeaders: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      timeout: env.requestTimeoutMs,
    });
    log.debug('fixture: apiClient created', { baseURL: env.apiBaseUrl });
    await use(client);
  },

  auth: async ({ apiClient }, use) => {
    const manager = new AuthManager(apiClient, env);
    try {
      await manager.login();
      log.info('fixture: auth authenticated', { email: env.authEmail });
    } catch (err) {
      log.warn('fixture: auth login failed; auth-dependent tests will skip', {
        error: String((err as Error)?.message || err),
      });
    }
    await use(manager);
    try {
      await manager.logout();
    } catch {
      // ignore teardown failures
    }
  },
});

export { expect } from '@playwright/test';
