import { Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * ALL generic UI actions live here so step definitions stay thin.
 * Every method takes a selector already resolved by a page object
 * (src/pages/) — never pass raw selectors from feature files.
 * New interaction pattern? Add ONE method here + ONE thin step in
 * features/step_definitions/ui.steps.ts.
 */
export class UIActions {
  constructor(private readonly page: Page) {}

  async goto(urlPath: string): Promise<void> {
    await this.page.goto(urlPath || '/');
  }

  async click(selector: string): Promise<void> {
    await this.page.locator(selector).click();
  }

  async doubleClick(selector: string): Promise<void> {
    await this.page.locator(selector).dblclick();
  }

  async fill(selector: string, value: string): Promise<void> {
    await this.page.locator(selector).fill(value);
  }

  async selectOption(selector: string, value: string): Promise<void> {
    await this.page.locator(selector).selectOption(value);
  }

  async check(selector: string): Promise<void> {
    await this.page.locator(selector).check();
  }

  async uncheck(selector: string): Promise<void> {
    await this.page.locator(selector).uncheck();
  }

  async hover(selector: string): Promise<void> {
    await this.page.locator(selector).hover();
  }

  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  async waitForVisible(selector: string): Promise<void> {
    await this.page.locator(selector).waitFor({ state: 'visible' });
  }

  async waitForHidden(selector: string): Promise<void> {
    await this.page.locator(selector).waitFor({ state: 'hidden' });
  }

  async text(selector: string): Promise<string> {
    return ((await this.page.locator(selector).textContent()) ?? '').trim();
  }

  async inputValue(selector: string): Promise<string> {
    return this.page.locator(selector).inputValue();
  }

  /** Saves a screenshot under reports/screenshots/ and returns its path. */
  async screenshot(name: string): Promise<string> {
    const dir = path.resolve(process.cwd(), 'reports', 'screenshots');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${name.replace(/[^\w.-]+/g, '_')}.png`);
    await this.page.screenshot({ path: file, fullPage: true });
    return file;
  }
}
