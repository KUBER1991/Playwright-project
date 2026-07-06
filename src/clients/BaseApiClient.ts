import { APIRequestContext, request } from '@playwright/test';
import { XMLParser } from 'fast-xml-parser';
import { SystemConfig, buildAuthHeaders } from '../config/systems';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  /** Parsed body: JSON object for JSON responses, JS object for XML/SOAP, raw string otherwise. */
  body: unknown;
  raw: string;
  durationMs: number;
}

export interface SendOptions {
  headers?: Record<string, string>;
  params?: Record<string, string>;
  /** JSON-serializable body */
  data?: unknown;
  /** Raw text body (used for SOAP XML) */
  text?: string;
}

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@',
  removeNSPrefix: true, // "soapenv:Envelope" becomes "Envelope" so JSON paths stay simple
  parseTagValue: true
});

/**
 * Base HTTP client wrapping Playwright's APIRequestContext.
 * All protocol clients (REST / GraphQL / SOAP) go through send().
 * Reuse this class — do not create ad-hoc fetch/axios calls in step defs.
 */
export class BaseApiClient {
  protected ctx?: APIRequestContext;

  constructor(protected readonly system: SystemConfig) {}

  protected async context(): Promise<APIRequestContext> {
    if (!this.ctx) {
      this.ctx = await request.newContext({
        baseURL: this.system.baseUrl,
        timeout: Number(process.env.API_TIMEOUT_MS ?? 30000),
        extraHTTPHeaders: {
          ...(this.system.defaultHeaders ?? {}),
          ...buildAuthHeaders(this.system)
        }
      });
    }
    return this.ctx;
  }

  async send(method: HttpMethod, path: string, opts: SendOptions = {}): Promise<ApiResponse> {
    const ctx = await this.context();
    const started = Date.now();
    const res = await ctx.fetch(path, {
      method,
      headers: opts.headers,
      params: opts.params,
      data: opts.text !== undefined ? opts.text : opts.data
    });
    const durationMs = Date.now() - started;
    const raw = await res.text();
    return {
      status: res.status(),
      statusText: res.statusText(),
      headers: res.headers(),
      body: parseBody(raw, res.headers()['content-type'] ?? ''),
      raw,
      durationMs
    };
  }

  // Convenience wrappers so step defs read naturally
  get(path: string, opts?: SendOptions)    { return this.send('GET', path, opts); }
  post(path: string, opts?: SendOptions)   { return this.send('POST', path, opts); }
  put(path: string, opts?: SendOptions)    { return this.send('PUT', path, opts); }
  patch(path: string, opts?: SendOptions)  { return this.send('PATCH', path, opts); }
  delete(path: string, opts?: SendOptions) { return this.send('DELETE', path, opts); }

  async dispose(): Promise<void> {
    if (this.ctx) {
      await this.ctx.dispose();
      this.ctx = undefined;
    }
  }
}

function parseBody(raw: string, contentType: string): unknown {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (contentType.includes('json') || trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try { return JSON.parse(trimmed); } catch { /* fall through */ }
  }
  if (contentType.includes('xml') || trimmed.startsWith('<')) {
    try { return xmlParser.parse(trimmed); } catch { /* fall through */ }
  }
  return raw;
}
