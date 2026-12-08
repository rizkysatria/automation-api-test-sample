import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env (never committed). Falls back to .env.template values
// when .env is absent. Base URL is resolved from the official OpenAPI server URL and is
// intentionally NOT hardcoded here — see src/config/env.ts.
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const API_BASE_URL = process.env.API_BASE_URL || 'https://api.qaautomationlabs.com/v1';

export default defineConfig({
  testDir: path.resolve(__dirname, 'tests'),
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['html'], ['json']] : 'list',
  use: {
    baseURL: API_BASE_URL,
    // No browser is required for API tests. Keep headers minimal; auth is injected per-request.
    extraHTTPHeaders: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  },
  projects: [
    {
      name: 'api',
      testMatch: /.*\.spec\.ts$/,
    },
  ],
});
