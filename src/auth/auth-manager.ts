import { ApiClient } from '../core/api-client';
import { type EnvConfig } from '../config/env';
import { log } from '../logging/logger';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  user: any;
}

export class AuthManager {
  private readonly client: ApiClient;
  private readonly env: EnvConfig;
  private _accessToken: string | undefined;
  private _refreshToken: string | undefined;

  constructor(client: ApiClient, env: EnvConfig) {
    this.client = client;
    this.env = env;
  }

  /** Bearer token currently held (if any). */
  get token(): string | undefined {
    return this._accessToken;
  }

  get refreshToken(): string | undefined {
    return this._refreshToken;
  }

  get isAuthenticated(): boolean {
    return !!this._accessToken;
  }

  /** Headers to merge into authenticated requests. */
  bearerHeaders(): Record<string, string> {
    return this._accessToken ? { Authorization: `Bearer ${this._accessToken}` } : {};
  }

  /**
   * Merge auth headers into a Playwright request options object without mutating it.
   */
  withAuth(options?: Record<string, any>): Record<string, any> {
    return { ...(options || {}), headers: { ...(options?.headers || {}), ...this.bearerHeaders() } };
  }

  /**
   * Login with email/password. Credentials come from EnvConfig (loaded from .env),
   * never hardcoded. Falls back to env.authEmail / env.authPassword when args omitted.
   */
  async login(email?: string, password?: string): Promise<AuthTokens> {
    const loginEmail = email ?? this.env.authEmail;
    const loginPassword = password ?? this.env.authPassword;

    if (!loginEmail || !loginPassword) {
      throw new Error('AuthManager.login: no credentials provided (set AUTH_EMAIL / AUTH_PASSWORD in .env).');
    }

    const res = await this.client.post<{ accessToken?: string; refreshToken?: string; expiresIn?: number; tokenType?: string; user?: any }>(
      '/auth/login',
      this.client.jsonBody({ email: loginEmail, password: loginPassword })
    );

    if (!res.ok || !res.data) {
      throw new Error(`Login failed: HTTP ${res.status}`);
    }

    const { accessToken, refreshToken, expiresIn, tokenType, user } = res.data as any;
    if (!accessToken) {
      throw new Error(`Login succeeded but no accessToken returned (HTTP ${res.status}).`);
    }

    this._accessToken = accessToken;
    this._refreshToken = refreshToken;

    log.info('AuthManager: login succeeded', {
      email: loginEmail,
      tokenType,
      expiresIn,
      userId: user?.id,
    });

    return {
      accessToken,
      refreshToken: refreshToken || '',
      expiresIn: expiresIn || 0,
      tokenType: tokenType || 'Bearer',
      user,
    };
  }

  /**
   * Refresh the access token using POST /auth/refresh.
   */
  async refresh(): Promise<AuthTokens> {
    const res = await this.client.post<{ accessToken?: string; refreshToken?: string; expiresIn?: number }>(
      '/auth/refresh',
      this.client.jsonBody({ refreshToken: this._refreshToken }, this.withAuth())
    );
    if (!res.ok || !res.data?.accessToken) {
      throw new Error(`Token refresh failed: HTTP ${res.status}`);
    }
    this._accessToken = res.data.accessToken;
    if (res.data.refreshToken) this._refreshToken = res.data.refreshToken;
    log.info('AuthManager: token refreshed');
    return {
      accessToken: this._accessToken,
      refreshToken: this._refreshToken || '',
      expiresIn: res.data.expiresIn || 0,
      tokenType: 'Bearer',
      user: undefined,
    };
  }

  /**
   * Logout (POST /auth/logout) and clear held tokens. Safe to call when unauthenticated.
   */
  async logout(): Promise<void> {
    try {
      await this.client.post('/auth/logout', this.withAuth());
    } catch {
      // ignore logout failures during teardown
    }
    this._accessToken = undefined;
    this._refreshToken = undefined;
    log.debug('AuthManager: tokens cleared');
  }

  /** Throw if not authenticated; useful in specs that require a valid token. */
  requireAuth(): void {
    if (!this._accessToken) {
      throw new Error('AuthManager: not authenticated. Provide AUTH_EMAIL / AUTH_PASSWORD or call login().');
    }
  }
}
