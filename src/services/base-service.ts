/**
 * BaseService — shared foundation for all domain API services.
 *
 * Provides standard CRUD + bulk operations against a single base path. All HTTP calls
 * go through the injected ApiClient (core layer). This class is free of domain logic;
 * domain services subclass it and only declare their base path (plus any domain-specific
 * methods). Auth headers are applied automatically when a bearer token is present.
 */
import { ApiClient } from '../core/api-client';
import { AuthManager } from '../auth/auth-manager';

export interface BaseServiceDependencies {
  client: ApiClient;
  auth: AuthManager;
}

export interface ListOptions {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  q?: string;
  [key: string]: any;
}

export class BaseService {
  protected readonly client: ApiClient;
  protected readonly auth: AuthManager;
  protected readonly basePath: string;

  constructor(deps: BaseServiceDependencies, basePath: string) {
    this.client = deps.client;
    this.auth = deps.auth;
    this.basePath = basePath.replace(/\/$/, '');
  }

  protected resourcePath(id?: number | string): string {
    return id === undefined || id === null
      ? this.basePath
      : `${this.basePath}/${encodeURIComponent(String(id))}`;
  }

  protected withAuth(options?: Record<string, any>): Record<string, any> {
    return this.auth.withAuth(options);
  }

  async list<T = any>(query?: ListOptions): Promise<any> {
    return this.client.get<T>(this.basePath, this.withAuth({ params: query }));
  }

  async getById<T = any>(id: number | string): Promise<any> {
    return this.client.get<T>(this.resourcePath(id), this.withAuth());
  }

  async create<T = any>(body: any, options?: Record<string, any>): Promise<any> {
    return this.client.post<T>(this.basePath, this.client.jsonBody(body, this.withAuth(options)));
  }

  async replace<T = any>(id: number | string, body: any, options?: Record<string, any>): Promise<any> {
    return this.client.put<T>(this.resourcePath(id), this.client.jsonBody(body, this.withAuth(options)));
  }

  async update<T = any>(id: number | string, body: any, options?: Record<string, any>): Promise<any> {
    return this.client.patch<T>(this.resourcePath(id), this.client.jsonBody(body, this.withAuth(options)));
  }

  async remove(id: number | string, options?: Record<string, any>): Promise<any> {
    return this.client.del(this.resourcePath(id), this.withAuth(options));
  }

  async bulkCreate<T = any>(items: any[], options?: Record<string, any>): Promise<any> {
    return this.client.post<T>(`${this.basePath}/bulk`, this.client.jsonBody(items, this.withAuth(options)));
  }

  async bulkDelete(options?: Record<string, any>): Promise<any> {
    return this.client.del(`${this.basePath}/bulk`, this.withAuth(options));
  }
}
