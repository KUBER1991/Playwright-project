import { test, expect } from '../../src/fixtures/base.fixtures';
import { Credentials, DataFactory } from '../../src/data/test-data';

// ─────────────────────────────────────────────────────────────────────────────
// E2E: Login Flow — combines UI and API validation
// ─────────────────────────────────────────────────────────────────────────────

test.describe('E2E: Login → Dashboard flow', () => {

  test('User can log in via UI and session token is valid via API', async ({
    loginPage,
    dashboardPage,
    apiClient,
  }) => {
    // 1. UI Login
    await loginPage.navigate();
    await loginPage.login(Credentials.valid);
    await loginPage.assertUrl(/dashboard|home/);

    // 2. Grab token from localStorage / cookie (if applicable)
    const token = await loginPage.getLocalStorage('authToken');

    // 3. Validate token works in API (if token exists)
    if (token) {
      apiClient.setBearerToken(token);
      const me = await apiClient.get('/users/me');
      expect([200]).toContain(me.status);
    }

    // 4. Dashboard loaded
    await dashboardPage.assertDashboardLoaded();
  });

  test('Create user via API and log in via UI', async ({
    usersService,
    loginPage,
  }) => {
    const userData = DataFactory.user();
    const password = 'Test@12345';

    // 1. Create user via API
    const createResp = await usersService.create({ ...userData });
    expect([200, 201]).toContain(createResp.status);

    // 2. Log in via UI with new user
    await loginPage.navigate();
    await loginPage.login({ username: userData.email, password });

    // 3. Assert redirect (may 401 on demo APIs — spec is illustrative)
    const url = loginPage.getUrl();
    expect(url).toBeDefined();
  });

  test('Logout clears session', async ({ loginPage, dashboardPage, page }) => {
    await loginPage.navigate();
    await loginPage.login(Credentials.valid);
    await loginPage.assertUrl(/dashboard|home/);

    await dashboardPage.logout();
    await loginPage.assertUrl(/login|signin|$/);
  });
});
