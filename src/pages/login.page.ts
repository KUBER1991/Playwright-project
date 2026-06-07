import { type Page } from '@playwright/test';
import { BasePage } from './base.page';
import type { Credentials } from '../types';
import { Logger } from '../utils/logger';

// ─────────────────────────────────────────────────────────────────────────────
// LoginPage — example Page Object
// ─────────────────────────────────────────────────────────────────────────────

export class LoginPage extends BasePage {
  readonly path = '/login';

  // ── Locators ──────────────────────────────────────────────────────────────
  private get usernameInput() { return this.page.getByLabel(/username|email/i); }
  private get passwordInput() { return this.page.getByLabel(/password/i); }
  private get submitButton()  { return this.page.getByRole('button', { name: /sign in|log in|submit/i }); }
  private get errorMessage()  { return this.page.getByRole('alert'); }
  private get rememberMe()    { return this.page.getByLabel(/remember me/i); }
  private get forgotLink()    { return this.page.getByRole('link', { name: /forgot/i }); }

  // ── Actions ───────────────────────────────────────────────────────────────

  async login(credentials: Credentials): Promise<void> {
    Logger.step(`Login as: ${credentials.username}`);
    await this.fill(this.usernameInput, credentials.username);
    await this.fill(this.passwordInput, credentials.password);
    await this.click(this.submitButton);
  }

  async loginAndWait(credentials: Credentials): Promise<void> {
    await this.login(credentials);
    await this.waitForNavigation();
  }

  async loginWithRememberMe(credentials: Credentials): Promise<void> {
    await this.fill(this.usernameInput, credentials.username);
    await this.fill(this.passwordInput, credentials.password);
    await this.check(this.rememberMe);
    await this.click(this.submitButton);
  }

  async clickForgotPassword(): Promise<void> {
    await this.click(this.forgotLink);
  }

  // ── Validations ───────────────────────────────────────────────────────────

  async assertLoginPageLoaded(): Promise<void> {
    await this.assertVisible(this.usernameInput);
    await this.assertVisible(this.passwordInput);
    await this.assertVisible(this.submitButton);
  }

  async assertErrorMessage(message: string): Promise<void> {
    await this.assertVisible(this.errorMessage);
    await this.assertContainsText(this.errorMessage, message);
  }

  async assertRedirectedAfterLogin(expectedUrl: string | RegExp): Promise<void> {
    await this.assertUrl(expectedUrl);
  }
}
