import { generateUser, generateAddress } from '../utils/helpers';
import type { Credentials, UserData } from '../types';

// ─────────────────────────────────────────────────────────────────────────────
// Static test data
// ─────────────────────────────────────────────────────────────────────────────

export const Credentials = {
  valid: {
    username: process.env.USERNAME ?? 'admin@example.com',
    password: process.env.PASSWORD ?? 'admin123',
  } satisfies import('../types').Credentials,

  invalid: {
    username: 'wrong@example.com',
    password: 'wrongpassword',
  } satisfies import('../types').Credentials,

  locked: {
    username: 'locked@example.com',
    password: 'locked123',
  } satisfies import('../types').Credentials,
};

export const TestUsers = {
  admin: generateUser({ email: 'admin@example.com' }),
  standard: generateUser({ email: 'user@example.com' }),
  readonly: generateUser({ email: 'readonly@example.com' }),
};

export const TestAddresses = {
  us: generateAddress({ country: 'US' }),
  ca: generateAddress({ country: 'CA' }),
};

// ── Dynamic generators ────────────────────────────────────────────────────────
export const DataFactory = {
  user: (overrides?: Partial<UserData>) => generateUser(overrides),
  address: () => generateAddress(),
};
