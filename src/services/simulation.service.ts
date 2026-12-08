import { ApiClient } from '../core/api-client';
import { AuthManager } from '../auth/auth-manager';

/**
 * SimulationService — covers the /simulate/* domain used for negative, resilience and
 * failure-simulator testing (4xx/5xx, delays, timeouts, 429, flaky, malformed JSON, etc.).
 */
export class SimulationService {
  private readonly client: ApiClient;
  private readonly auth: AuthManager;

  constructor(client: ApiClient, auth: AuthManager) {
    this.client = client;
    this.auth = auth;
  }

  async status(code: number) {
    return this.client.get(`/simulate/status/${code}`);
  }

  async delay(seconds: number) {
    return this.client.get(`/simulate/delay/${seconds}`);
  }

  async timeout() {
    return this.client.get('/simulate/timeout');
  }

  async error() {
    return this.client.get('/simulate/error');
  }

  async unstable() {
    return this.client.get('/simulate/unstable');
  }

  async rateLimit() {
    return this.client.get('/simulate/rate-limit');
  }

  async invalidJson() {
    return this.client.get('/simulate/invalid-json');
  }

  async empty() {
    return this.client.get('/simulate/empty');
  }

  async nullBody() {
    return this.client.get('/simulate/null');
  }

  async headers() {
    return this.client.get('/simulate/headers', this.auth.withAuth());
  }

  async echo(options?: Record<string, any>) {
    return this.client.get('/simulate/echo', this.auth.withAuth(options));
  }
}
