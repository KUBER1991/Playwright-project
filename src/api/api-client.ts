import { type APIRequestContext, type APIResponse } from '@playwright/test';
import type { ApiRequestOptions, ApiResponse } from '../types';
import { Logger } from '../utils/logger';
import { envConfig } from '../../config/env.config';

// ─────────────────────────────────────────────────────────────────────────────
// ApiClient — wraps Playwright's APIRequestContext with logging,
// auth-header injection, timing, and typed responses.
// ─────────────────────────────────────────────────────────────────────────────

export class ApiClient {
  private readonly request: APIRequestContext;
  private readonly baseUrl: string;
  private defaultHeaders: Record<string, string>;

  constructor(request: APIRequestContext, baseUrl?: string) {
    this.request = request;
    this.baseUrl = baseUrl ?? envConfig.apiBaseUrl;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

  // ── Auth ───────────────────────────────────────────────────────────────────

  setBearerToken(token: string): void {
    this.defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  setApiKey(key: string, headerName = 'X-API-Key'): void {
    this.defaultHeaders[headerName] = key;
  }

  setDefaultHeader(name: string, value: string): void {
    this.defaultHeaders[name] = value;
  }

  removeHeader(name: string): void {
    delete this.defaultHeaders[name];
  }

  // ── Core request ───────────────────────────────────────────────────────────

  async send<T = unknown>(options: ApiRequestOptions): Promise<ApiResponse<T>> {
    const {
      endpoint,
      method = 'GET',
      headers = {},
      body,
      params,
      token,
      timeout = envConfig.apiTimeout,
    } = options;

    const url = this.buildUrl(endpoint, params);
    const mergedHeaders: Record<string, string> = {
      ...this.defaultHeaders,
      ...headers,
    };
    if (token) {
      mergedHeaders['Authorization'] = `Bearer ${token}`;
    }

    Logger.step(`${method} ${url}`);
    if (body) Logger.debug('Request body', body);

    const start = Date.now();
    let raw: APIResponse;

    switch (method) {
      case 'GET':
        raw = await this.request.get(url, { headers: mergedHeaders, timeout });
        break;
      case 'POST':
        raw = await this.request.post(url, { headers: mergedHeaders, data: body, timeout });
        break;
      case 'PUT':
        raw = await this.request.put(url, { headers: mergedHeaders, data: body, timeout });
        break;
      case 'PATCH':
        raw = await this.request.patch(url, { headers: mergedHeaders, data: body, timeout });
        break;
      case 'DELETE':
        raw = await this.request.delete(url, { headers: mergedHeaders, timeout });
        break;
      default:
        throw new Error(`Unsupported HTTP method: ${method}`);
    }

    const responseTime = Date.now() - start;
    const responseBody = await this.parseBody<T>(raw);
    const responseHeaders = raw.headers() as Record<string, string>;

    Logger.info(`${method} ${url} → ${raw.status()} (${responseTime}ms)`);
    Logger.debug('Response body', responseBody);

    return {
      status: raw.status(),
      statusText: raw.statusText(),
      body: responseBody,
      headers: responseHeaders,
      ok: raw.ok(),
      responseTime,
    };
  }

  // ── Convenience methods ────────────────────────────────────────────────────

  async get<T = unknown>(
    endpoint: string,
    params?: Record<string, string | number | boolean>,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.send<T>({ endpoint, method: 'GET', params, headers });
  }

  async post<T = unknown>(
    endpoint: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.send<T>({ endpoint, method: 'POST', body, headers });
  }

  async put<T = unknown>(
    endpoint: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.send<T>({ endpoint, method: 'PUT', body, headers });
  }

  async patch<T = unknown>(
    endpoint: string,
    body?: unknown,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.send<T>({ endpoint, method: 'PATCH', body, headers });
  }

  async delete<T = unknown>(
    endpoint: string,
    headers?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    return this.send<T>({ endpoint, method: 'DELETE', headers });
  }

  // ── Raw Playwright response ────────────────────────────────────────────────

  async getRaw(endpoint: string): Promise<APIResponse> {
    return this.request.get(this.buildUrl(endpoint));
  }

  // ── Helpers ────────────────────────────────────────────────────────────────

  private buildUrl(endpoint: string, params?: Record<string, string | number | boolean>): string {
    const base = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;
    if (!params) return base;
    const url = new URL(base);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
    return url.toString();
  }

  private async parseBody<T>(response: APIResponse): Promise<T> {
    const contentType = response.headers()['content-type'] ?? '';
    try {
      if (contentType.includes('application/json')) {
        return (await response.json()) as T;
      }
      return (await response.text()) as unknown as T;
    } catch {
      return (await response.text()) as unknown as T;
    }
  }
}
