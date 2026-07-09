import { Browser, BrowserContext, Page, chromium, firefox, webkit } from '@playwright/test';
import { SystemConfig } from '../config/systems';

/**
 * Manages the browser lifecycle for UI scenarios.
 * Browser choice and headless mode come from env vars, never hard-coded:
 *   BROWSER=chromium|firefox|webkit  (default chromium)
 *   HEADLESS=true|false              (default true)
 *   UI_TIMEOUT_MS                    (default 15000; actions + navigation)
 * One BrowserManager per web system, held by the World for one scenario.
 */
export class BrowserManager {
  private browser?: Browser;
  private context?: BrowserContext;
  private page?: Page;

  constructor(private readonly system: SystemConfig) {}

  async open(): Promise<Page> {
    if (this.page) return this.page;
    const engineName = (process.env.BROWSER ?? 'chromium').toLowerCase();
    const engine = engineName === 'firefox' ? firefox : engineName === 'webkit' ? webkit : chromium;
    this.browser = await engine.launch({ headless: (process.env.HEADLESS ?? 'true') !== 'false' });
    this.context = await this.browser.newContext({ baseURL: this.system.baseUrl });
    this.page = await this.context.newPage();
    const timeout = Number(process.env.UI_TIMEOUT_MS ?? 15000);
    this.page.setDefaultTimeout(timeout);
    this.page.setDefaultNavigationTimeout(timeout);
    return this.page;
  }

  getPage(): Page {
    if (!this.page) {
      throw new Error('Browser not open. Start with: Given I open the "<SYSTEM>" web application');
    }
    return this.page;
  }

  async close(): Promise<void> {
    await this.context?.close().catch(() => {});
    await this.browser?.close().catch(() => {});
    this.page = undefined;
    this.context = undefined;
    this.browser = undefined;
  }
}
