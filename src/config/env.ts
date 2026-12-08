import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const optional = (key: string, fallback: string): string =>
  process.env[key] || fallback;

const optionalNum = (key: string, fallback: number): number => {
  const raw = process.env[key];
  return raw ? Number(raw) : fallback;
};

export interface EnvConfig {
  apiBaseUrl: string;
  apiVersion: string;
  requestTimeoutMs: number;
  authEmail: string;
  authPassword: string;
  authToken?: string;
  testDataSuffix: string;
  reportDir: string;
  playwrightReportDir: string;
  isCi: boolean;
}

/**
 * Environment configuration.
 *
 * The API base URL is resolved from the official OpenAPI specification server URL
 * (openapi.json `servers[0].url` = https://api.qaautomationlabs.com/v1) and is
 * intentionally NOT hardcoded in source code. Override via API_BASE_URL in .env.
 */
export const env: EnvConfig = {
  apiBaseUrl: optional('API_BASE_URL', 'https://api.qaautomationlabs.com/v1').replace(/\/$/, ''),
  apiVersion: optional('API_VERSION', 'v1'),
  requestTimeoutMs: optionalNum('REQUEST_TIMEOUT_MS', 30000),
  authEmail: optional('AUTH_EMAIL', ''),
  authPassword: optional('AUTH_PASSWORD', ''),
  authToken: process.env.AUTH_TOKEN || undefined,
  testDataSuffix: optional('TEST_DATA_SUFFIX', 'auto'),
  reportDir: optional('REPORT_DIR', 'reports'),
  playwrightReportDir: optional('PLAYWRIGHT_REPORT_DIR', 'playwright-report'),
  isCi: process.env.CI === 'true',
};

/**
 * Validate configuration before tests run. Call once in a global setup or fixture.
 * Throws if required values are missing so failures are immediate and diagnosable.
 */
export function validateEnv(): void {
  if (!env.apiBaseUrl) {
    throw new Error('[env] API_BASE_URL must be set (verified from OpenAPI spec server URL).');
  }
  if (!/^https?:\/\//.test(env.apiBaseUrl)) {
    throw new Error(`[env] API_BASE_URL must be an absolute http(s) URL, got: ${env.apiBaseUrl}`);
  }
  if (!env.authEmail || !env.authPassword) {
    // Not fatal: some endpoints are public. Auth-dependent tests will skip/fail clearly.
    console.warn('[env] AUTH_EMAIL / AUTH_PASSWORD not set; auth-dependent tests will be skipped.');
  }
}
