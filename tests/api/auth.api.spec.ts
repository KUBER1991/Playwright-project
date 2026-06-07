import { test, expect } from '../../src/fixtures/base.fixtures';
import { ApiAssertions } from '../../src/utils/assertions';
import { Credentials, DataFactory } from '../../src/data/test-data';

// ─────────────────────────────────────────────────────────────────────────────
// Auth API Tests
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Auth API', () => {

  test('POST /auth/login → 200 with token for valid credentials', async ({ authService }) => {
    const response = await authService.login(Credentials.valid);

    await ApiAssertions.statusCode(response as never, 200);
    await ApiAssertions.matchesSchema(response.body, ['token', 'user']);
    expect(response.body.token).toBeTruthy();
    expect(response.responseTime).toBeLessThan(3000);
  });

  test('POST /auth/login → 401 for invalid credentials', async ({ authService }) => {
    const response = await authService.login(Credentials.invalid);

    expect(response.status).toBe(401);
  });

  test('POST /auth/login → 400 for missing fields', async ({ apiClient }) => {
    const response = await apiClient.post('/auth/login', {});
    expect([400, 422]).toContain(response.status);
  });

  test('POST /auth/register → 201 with new user', async ({ authService }) => {
    const user = DataFactory.user();
    const response = await authService.register({
      name:     `${user.firstName} ${user.lastName}`,
      email:    user.email,
      password: 'Password@123',
    });

    await ApiAssertions.matchesSchema(response.body, ['token', 'user']);
    expect([200, 201]).toContain(response.status);
  });

  test('POST /auth/logout → 200 after successful login', async ({ authService }) => {
    const loginRes = await authService.login(Credentials.valid);
    expect(loginRes.body.token).toBeTruthy();

    const logoutRes = await authService.logout(loginRes.body.token);
    expect([200, 204]).toContain(logoutRes.status);
  });
});
