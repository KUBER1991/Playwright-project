import { test, expect } from '../../src/fixtures/base.fixtures';
import { ApiAssertions } from '../../src/utils/assertions';
import { DataFactory } from '../../src/data/test-data';

// ─────────────────────────────────────────────────────────────────────────────
// Users CRUD API Tests
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Users API', () => {

  test('GET /users → 200 with array of users', async ({ usersService }) => {
    const response = await usersService.getAll();

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    await ApiAssertions.responseTimeBelow(response.responseTime, 3000);
  });

  test('GET /users?page=1&limit=10 → respects pagination params', async ({ usersService }) => {
    const response = await usersService.getAll({ page: 1, limit: 10 });

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeLessThanOrEqual(10);
  });

  test('GET /users/:id → 200 with single user', async ({ usersService }) => {
    // First get all, then fetch first user by id
    const list = await usersService.getAll({ limit: 1 });
    expect(list.status).toBe(200);

    const userId = (list.body as { id: number }[])[0]?.id;
    test.skip(!userId, 'No users available to test GET by ID');

    const response = await usersService.getById(userId);
    expect(response.status).toBe(200);
    await ApiAssertions.matchesSchema(response.body, ['id', 'email']);
  });

  test('GET /users/:id → 404 for non-existent user', async ({ usersService }) => {
    const response = await usersService.getById(999999);
    expect(response.status).toBe(404);
  });

  test('POST /users → 201 with created user', async ({ usersService }) => {
    const user = DataFactory.user();
    const response = await usersService.create({
      firstName: user.firstName,
      lastName:  user.lastName,
      email:     user.email,
    });

    expect([200, 201]).toContain(response.status);
    await ApiAssertions.fieldEquals(response.body as Record<string, unknown>, 'email', user.email);
  });

  test('PUT /users/:id → 200 with updated user', async ({ usersService }) => {
    const list = await usersService.getAll({ limit: 1 });
    const userId = (list.body as { id: number }[])[0]?.id;
    test.skip(!userId, 'No users available to test PUT');

    const updated = DataFactory.user();
    const response = await usersService.update(userId, {
      firstName: updated.firstName,
      lastName:  updated.lastName,
    });

    expect([200, 204]).toContain(response.status);
  });

  test('PATCH /users/:id → 200 with partially updated user', async ({ usersService }) => {
    const list = await usersService.getAll({ limit: 1 });
    const userId = (list.body as { id: number }[])[0]?.id;
    test.skip(!userId, 'No users available to test PATCH');

    const response = await usersService.patch(userId, { firstName: 'PatchedName' });
    expect([200, 204]).toContain(response.status);
  });

  test('DELETE /users/:id → 204', async ({ usersService }) => {
    // Create a user, then delete
    const user = DataFactory.user();
    const created = await usersService.create({
      firstName: user.firstName,
      lastName:  user.lastName,
      email:     user.email,
    });
    const userId = (created.body as { id: number }).id;
    test.skip(!userId, 'Could not create user for DELETE test');

    const response = await usersService.delete(userId);
    expect([200, 204]).toContain(response.status);
  });

  test('Response time is under 3000ms for GET /users', async ({ usersService }) => {
    const response = await usersService.getAll();
    await ApiAssertions.responseTimeBelow(response.responseTime, 3000);
  });
});
