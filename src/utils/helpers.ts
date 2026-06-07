import { faker } from '@faker-js/faker';
import type { UserData, AddressData } from '../types';

// ── String helpers ─────────────────────────────────────────────────────────
export function randomString(length = 8): string {
  return Math.random().toString(36).substring(2, 2 + length);
}

export function randomEmail(domain = 'testmail.com'): string {
  return `test_${randomString(6)}_${Date.now()}@${domain}`;
}

export function randomPhone(): string {
  return faker.phone.number();
}

// ── Number helpers ─────────────────────────────────────────────────────────
export function randomInt(min = 1, max = 1000): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ── Date helpers ───────────────────────────────────────────────────────────
export function formatDate(date: Date, format: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD-MM-YYYY' = 'YYYY-MM-DD'): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return format
    .replace('YYYY', String(y))
    .replace('MM', m)
    .replace('DD', d);
}

export function today(format?: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD-MM-YYYY'): string {
  return formatDate(new Date(), format);
}

export function futureDate(daysFromNow: number, format?: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD-MM-YYYY'): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return formatDate(d, format);
}

// ── Wait helpers ───────────────────────────────────────────────────────────
export async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ── Data generators ────────────────────────────────────────────────────────
export function generateUser(overrides: Partial<UserData> = {}): UserData {
  return {
    firstName: faker.person.firstName(),
    lastName:  faker.person.lastName(),
    email:     faker.internet.email(),
    phone:     faker.phone.number(),
    address:   generateAddress(),
    ...overrides,
  };
}

export function generateAddress(overrides: Partial<AddressData> = {}): AddressData {
  return {
    street:  faker.location.streetAddress(),
    city:    faker.location.city(),
    state:   faker.location.state({ abbreviated: true }),
    zip:     faker.location.zipCode(),
    country: 'US',
    ...overrides,
  };
}

// ── String matchers ────────────────────────────────────────────────────────
export function maskSensitive(value: string, visibleChars = 4): string {
  if (value.length <= visibleChars) return '***';
  return value.slice(0, visibleChars) + '*'.repeat(value.length - visibleChars);
}

// ── Object helpers ─────────────────────────────────────────────────────────
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function removeUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as Partial<T>;
}

// ── URL helpers ────────────────────────────────────────────────────────────
export function buildUrl(base: string, path: string, params?: Record<string, string | number | boolean>): string {
  const url = new URL(path, base);
  if (params) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  }
  return url.toString();
}
