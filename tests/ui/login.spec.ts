import { test, expect } from '../../src/fixtures/base.fixtures';
import { UIAssertions } from '../../src/utils/assertions';
import { Credentials } from '../../src/data/test-data';

// ─────────────────────────────────────────────────────────────────────────────
// Login UI Tests
// ─────────────────────────────────────────────────────────────────────────────

test.describe('Login Page', () => {

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
    await loginPage.assertLoginPageLoaded();
  });

  test('should display all login form elements', async ({ loginPage }) => {
    await loginPage.assertLoginPageLoaded();
  });

  test('should login successfully with valid credentials', async ({ loginPage }) => {
    await loginPage.login(Credentials.valid);
    await loginPage.assertUrl(/dashboard|home/);
  });

  test('should show error message with invalid credentials', async ({ loginPage }) => {
    await loginPage.login(Credentials.invalid);
    await loginPage.assertErrorMessage('Invalid credentials');
  });

  test('should show validation error when fields are empty', async ({ loginPage, page }) => {
    await page.getByRole('button', { name: /sign in|log in|submit/i }).click();
    // HTML5 validation or custom message
    const errorLocator = page.getByRole('alert').or(
      page.locator('[class*="error"], [class*="invalid"]').first()
    );
    await UIAssertions.isVisible(errorLocator);
  });

  test('should toggle password visibility', async ({ page }) => {
    const passwordInput = page.getByLabel(/password/i);
    const toggleButton = page.getByRole('button', { name: /show|hide|toggle/i });

    await passwordInput.fill('secret123');
    await expect(passwordInput).toHaveAttribute('type', 'password');

    if (await toggleButton.isVisible()) {
      await toggleButton.click();
      await expect(passwordInput).toHaveAttribute('type', 'text');
    }
  });

  test('should navigate to forgot password page', async ({ loginPage }) => {
    await loginPage.clickForgotPassword();
    await loginPage.assertUrl(/forgot|reset/);
  });
});
