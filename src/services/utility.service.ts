import { ApiClient } from '../core/api-client';

/**
 * UtilityService — covers health check and platform statistics.
 */
export class UtilityService {
  private readonly client: ApiClient;

  constructor(client: ApiClient) {
    this.client = client;
  }

  async status() {
    return this.client.get('/status');
  }

  async stats() {
    return this.client.get('/stats');
  }
}
