/**
 * Core API Client.
 *
 * Thin wrapper over Playwright's APIRequestContext. This layer is intentionally free of
 * domain-specific behavior: it only handles HTTP transport, headers, base URL resolution,
 * timeout, response envelope parsing, and logging. Domain logic lives in src/services.
 */
import { APIRequestContext, APIResponse } from '@playwright/test';
import { log } from '../logging/logger';
import { env } from '../config/env';

export interface ApiClientConfig {
  baseURL: string;
  defaultHeaders?: Record<string, string>;
  timeout?: number;
}

export interface EnvelopeMeta {
  requestId?: string;
  responseTimeMs?: number;
  timestamp?: string;
  apiVersion?: string;
}

export interface ApiResponse<T = any> {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  url: string;
  method: string;
  ok: boolean;
  body: T;
  /** Envelope `data` field when the API returns the standard envelope; otherwise the whole body. */
  data?: T;
  meta?: EnvelopeMeta;
  pagination?: any;
  raw: APIResponse;
}

function isJson(response: APIResponse): boolean {
  const ct = response.headers()['content-type'] || '';
  return ct.includes('application/json');
}

async function safeJson(response: APIResponse): Promise<any> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

export class ApiClient {
  private readonly context: APIRequestContext;
  private readonly baseURL: string;
  private readonly defaultHeaders: Record<string, string>;
  private readonly timeout: number;

  constructor(request: APIRequestContext, config: ApiClientConfig) {
    this.context = request;
    this.baseURL = config.baseURL.replace(/\/$/, '');
    this.defaultHeaders = { 'Accept': 'application/json', ...(config.defaultHeaders || {}) };
    this.timeout = config.timeout || env.requestTimeoutMs;
  }

  private buildUrl(path: string): string {
    const normalized = path.startsWith('/') ? path.slice(1) : path;
    return `${this.baseURL}/${normalized}`;
  }

  private headers(extra?: Record<string, string>): Record<string, string> {
    return { ...this.defaultHeaders, ...(extra || {}) };
  }

  /**
   * Lowest-level HTTP call. All other methods delegate here.
   */
  async request<T = any>(
    method: string,
    path: string,
    options: Parameters<APIRequestContext['fetch']>[1] = {}
  ): Promise<ApiResponse<T>> {
    const url = this.buildUrl(path);
    const methodUpper = method.toUpperCase();
    const start = process.hrtime.bigint();

    log.debug(`API ${methodUpper} ${url}`, { headers: this.headers(options.headers) });

    let raw: APIResponse;
    try {
      raw = await this.context.fetch(url, {
        method: methodUpper,
        headers: this.headers(options.headers),
        ...options,
        timeout: options.timeout ?? this.timeout,
      });
    } catch (err) {
      const durMs = Number(process.hrtime.bigint() - start) / 1_000_000;
      log.error(`API ${methodUpper} ${url} failed`, { error: String((err as Error)?.message || err), durationMs: durMs });
      throw err;
    }

    const durMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    const ok = raw.ok(); // true for 2xx
    const status = raw.status();

    let body: any = undefined;
    let parsedJson: any = undefined;
    if (isJson(raw)) {
      parsedJson = await safeJson(raw);
      // If the content-type is JSON but the body is malformed (e.g. /simulate/invalid-json),
      // capture the raw text so the caller can inspect it instead of getting `undefined`.
      body = parsedJson !== undefined ? parsedJson : await raw.text();
    } else {
      body = await raw.text();
    }

    // Normalize the standard envelope { data, pagination?, meta? }
    let data: T = body as T;
    let meta: EnvelopeMeta | undefined;
    let pagination: any;
    if (parsedJson && typeof parsedJson === 'object' && !Array.isArray(parsedJson) && 'data' in parsedJson) {
      data = parsedJson.data as T;
      meta = parsedJson.meta as EnvelopeMeta;
      pagination = parsedJson.pagination;
    }

    const response: ApiResponse<T> = {
      status,
      statusText: raw.statusText(),
      headers: raw.headers() as Record<string, string>,
      url,
      method: methodUpper,
      ok,
      body,
      data,
      meta,
      pagination,
      raw,
    };

    log.info(`API ${methodUpper} ${url} -> ${status} ${ok ? 'OK' : 'ERR'} (${durMs.toFixed(2)}ms)`, {
      status,
      ok,
      requestId: meta?.requestId,
    });

    return response;
  }

  async get<T = any>(path: string, options?: Parameters<APIRequestContext['fetch']>[1]): Promise<ApiResponse<T>> {
    return this.request<T>('GET', path, options);
  }

  async post<T = any>(path: string, options?: Parameters<APIRequestContext['fetch']>[1]): Promise<ApiResponse<T>> {
    return this.request<T>('POST', path, options);
  }

  async put<T = any>(path: string, options?: Parameters<APIRequestContext['fetch']>[1]): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', path, options);
  }

  async patch<T = any>(path: string, options?: Parameters<APIRequestContext['fetch']>[1]): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', path, options);
  }

  async del<T = any>(path: string, options?: Parameters<APIRequestContext['fetch']>[1]): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', path, options);
  }

  /**
   * Helper to send JSON body.
   */
  jsonBody<T = any>(obj: T, extra?: Record<string, any>): Parameters<APIRequestContext['fetch']>[1] {
    return {
      data: JSON.stringify(obj),
      headers: { 'Content-Type': 'application/json', ...(extra?.headers || {}) },
    };
  }

  /**
   * Helper to send multipart form data (file uploads).
   */
  multipartBody(parts: { name: string; value: string | { name: string; mimeType: string; buffer: Buffer } }[]): Parameters<APIRequestContext['fetch']>[1] {
    const multipart: Record<string, string | { name: string; mimeType: string; buffer: Buffer }> = {};
    for (const part of parts) {
      multipart[part.name] = part.value;
    }
    return { multipart };
  }
}
