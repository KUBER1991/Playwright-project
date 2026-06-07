// ─────────────────────────────────────────────────────────────────────────────
// Shared TypeScript types used across the entire framework
// ─────────────────────────────────────────────────────────────────────────────

// ── API ───────────────────────────────────────────────────────────────────────
export interface ApiRequestOptions {
  endpoint: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
  params?: Record<string, string | number | boolean>;
  token?: string;
  timeout?: number;
}

export interface ApiResponse<T = unknown> {
  status: number;
  statusText: string;
  body: T;
  headers: Record<string, string>;
  ok: boolean;
  responseTime: number;
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export interface Credentials {
  username: string;
  password: string;
}

export interface AuthToken {
  token: string;
  expiresAt?: number;
}

// ── UI ────────────────────────────────────────────────────────────────────────
export interface SelectOption {
  label?: string;
  value?: string;
}

export interface TableCell {
  row: number;
  column: number | string;
}

export interface WaitOptions {
  timeout?: number;
  state?: 'attached' | 'detached' | 'visible' | 'hidden';
}

// ── Test data ─────────────────────────────────────────────────────────────────
export interface UserData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: AddressData;
}

export interface AddressData {
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

// ── Env config ────────────────────────────────────────────────────────────────
export interface EnvConfig {
  baseUrl: string;
  apiBaseUrl: string;
  username: string;
  password: string;
  apiToken: string;
  defaultTimeout: number;
  apiTimeout: number;
}

// ── Validation ────────────────────────────────────────────────────────────────
export type AssertionType =
  | 'equals'
  | 'contains'
  | 'startsWith'
  | 'endsWith'
  | 'matches'
  | 'greaterThan'
  | 'lessThan';

export interface ValidationRule {
  field: string;
  type: AssertionType;
  expected: unknown;
}
