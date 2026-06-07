import { type Page } from '@playwright/test';
import { BasePage } from '../pages/base.page';

// ─────────────────────────────────────────────────────────────────────────────
// HeaderComponent — reusable navigation header component
// Used by any Page Object that has this header.
// ─────────────────────────────────────────────────────────────────────────────

export class HeaderComponent extends BasePage {
  readonly path = '/';

  // ── Locators ──────────────────────────────────────────────────────────────
  get logo()          { return this.page.getByRole('link', { name: /home|logo/i }); }
  get navLinks()      { return this.page.getByRole('navigation').getByRole('link'); }
  get searchInput()   { return this.page.getByRole('searchbox'); }
  get cartIcon()      { return this.page.getByRole('link', { name: /cart/i }); }
  get userMenu()      { return this.page.getByRole('button', { name: /account|profile|user/i }); }
  get notifBadge()    { return this.page.getByTestId('notification-badge'); }

  // ── Actions ───────────────────────────────────────────────────────────────

  async search(query: string): Promise<void> {
    await this.fill(this.searchInput, query);
    await this.pressKey(this.searchInput, 'Enter');
  }

  async clickLogo(): Promise<void> {
    await this.click(this.logo);
  }

  async openUserMenu(): Promise<void> {
    await this.click(this.userMenu);
  }

  async navigateTo(linkText: string): Promise<void> {
    await this.click(this.page.getByRole('navigation').getByRole('link', { name: linkText }));
  }

  async getNavLinkTexts(): Promise<string[]> {
    return this.getAllTexts(this.navLinks);
  }

  async getNotificationCount(): Promise<string> {
    return this.getText(this.notifBadge);
  }

  // ── Validations ───────────────────────────────────────────────────────────

  async assertNavLinkExists(text: string): Promise<void> {
    await this.assertVisible(this.page.getByRole('navigation').getByRole('link', { name: text }));
  }

  async assertLogoVisible(): Promise<void> {
    await this.assertVisible(this.logo);
  }
}
