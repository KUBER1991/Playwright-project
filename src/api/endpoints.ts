// ─────────────────────────────────────────────────────────────────────────────
// Centralised API endpoint constants
// ─────────────────────────────────────────────────────────────────────────────

export const Endpoints = {
  // ── Auth ───────────────────────────────────────────────────────────────────
  AUTH: {
    LOGIN:          '/auth/login',
    LOGOUT:         '/auth/logout',
    REFRESH:        '/auth/refresh',
    REGISTER:       '/auth/register',
    FORGOT_PASSWORD:'/auth/forgot-password',
  },

  // ── Users ──────────────────────────────────────────────────────────────────
  USERS: {
    BASE:           '/users',
    BY_ID:         (id: number | string) => `/users/${id}`,
    ME:             '/users/me',
    SEARCH:         '/users/search',
  },

  // ── Products ───────────────────────────────────────────────────────────────
  PRODUCTS: {
    BASE:           '/products',
    BY_ID:         (id: number | string) => `/products/${id}`,
    CATEGORIES:     '/products/categories',
    SEARCH:         '/products/search',
  },

  // ── Orders ─────────────────────────────────────────────────────────────────
  ORDERS: {
    BASE:           '/orders',
    BY_ID:         (id: number | string) => `/orders/${id}`,
    STATUS:        (id: number | string) => `/orders/${id}/status`,
  },
} as const;
