import { test as base, type Page, type APIRequestContext } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { DashboardPage } from '../pages/dashboard.page';
import { ApiClient } from '../api/api-client';
import { AuthService } from '../api/services/auth.service';
import { UsersService } from '../api/services/users.service';
import { envConfig } from '../../config/env.config';

// ─────────────────────────────────────────────────────────────────────────────
// Custom fixtures — extend this `test` in your spec files instead of
// importing directly from @playwright/test.
// ─────────────────────────────────────────────────────────────────────────────

export type CustomFixtures = {
  // ── Pages ─────────────────────────────────────────────────────────────────
  loginPage: LoginPage;
  dashboardPage: DashboardPage;

  // ── API ───────────────────────────────────────────────────────────────────
  apiClient: ApiClient;
  authService: AuthService;
  usersService: UsersService;

  // ── Auth shortcuts ─────────────────────────────────────────────────────────
  authenticatedPage: Page;
  apiToken: string;
};

export const test = base.extend<CustomFixtures>({

  // ── Page fixtures ──────────────────────────────────────────────────────────

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  // ── API fixtures ───────────────────────────────────────────────────────────

  apiClient: async ({ request }, use) => {
    const client = new ApiClient(request);
    if (envConfig.apiToken) {
      client.setBearerToken(envConfig.apiToken);
    }
    await use(client);
  },

  authService: async ({ apiClient }, use) => {
    await use(new AuthService(apiClient));
  },

  usersService: async ({ apiClient }, use) => {
    await use(new UsersService(apiClient));
  },

  // ── Authenticated page (auto-login before test) ────────────────────────────

  apiToken: async ({ authService }, use) => {
    const response = await authService.login({
      username: envConfig.username,
      password: envConfig.password,
    });
    const token = response.body?.token ?? '';
    await use(token);
  },

  authenticatedPage: async ({ page, loginPage }, use) => {
    await loginPage.navigate();
    await loginPage.login({
      username: envConfig.username,
      password: envConfig.password,
    });
    await page.waitForURL(/dashboard|home/);
    await use(page);
  },
});

// Re-export expect from Playwright so specs only need one import
export { expect } from '@playwright/test';
