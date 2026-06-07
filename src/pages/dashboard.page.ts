import { type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class DashboardPage extends BasePage {
  readonly path = '/dashboard';

  // ── Locators ──────────────────────────────────────────────────────────────
  get header()       { return this.page.getByRole('heading', { level: 1 }); }
  get navMenu()      { return this.page.getByRole('navigation'); }
  get userAvatar()   { return this.page.getByTestId('user-avatar'); }
  get logoutButton() { return this.page.getByRole('button', { name: /logout|sign out/i }); }
  get notification() { return this.page.getByRole('status'); }

  // ── Actions ───────────────────────────────────────────────────────────────

  async logout(): Promise<void> {
    await this.click(this.userAvatar);
    await this.click(this.logoutButton);
  }

  async navigateTo(section: string): Promise<void> {
    await this.click(this.navMenu.getByRole('link', { name: section }));
  }

  // ── Validations ───────────────────────────────────────────────────────────

  async assertDashboardLoaded(): Promise<void> {
    await this.assertVisible(this.header);
    await this.assertVisible(this.navMenu);
  }

  async assertWelcomeMessage(username: string): Promise<void> {
    await this.assertContainsText(this.header, username);
  }
}
