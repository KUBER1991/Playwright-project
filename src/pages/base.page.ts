import { type Page, type Locator, type FrameLocator, expect } from '@playwright/test';
import { Logger } from '../utils/logger';
import { sleep } from '../utils/helpers';

// ─────────────────────────────────────────────────────────────────────────────
// BasePage — every Page Object extends this class.
// It provides every generic UI action and validation method needed.
// ─────────────────────────────────────────────────────────────────────────────

export abstract class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Abstract ───────────────────────────────────────────────────────────────
  /** Each page defines its own path */
  abstract readonly path: string;

  // ── Navigation ─────────────────────────────────────────────────────────────

  async navigate(path?: string): Promise<void> {
    const url = path ?? this.path;
    Logger.step(`Navigate to: ${url}`);
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async navigateAndWait(path?: string): Promise<void> {
    const url = path ?? this.path;
    Logger.step(`Navigate (networkidle) to: ${url}`);
    await this.page.goto(url, { waitUntil: 'networkidle' });
  }

  async reload(): Promise<void> {
    Logger.step('Reload page');
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  async goBack(): Promise<void> {
    Logger.step('Navigate back');
    await this.page.goBack();
  }

  async goForward(): Promise<void> {
    Logger.step('Navigate forward');
    await this.page.goForward();
  }

  // ── Locators ────────────────────────────────────────────────────────────────

  getByTestId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }

  getByRole(role: Parameters<Page['getByRole']>[0], options?: Parameters<Page['getByRole']>[1]): Locator {
    return this.page.getByRole(role, options);
  }

  getByLabel(text: string | RegExp): Locator {
    return this.page.getByLabel(text);
  }

  getByPlaceholder(text: string | RegExp): Locator {
    return this.page.getByPlaceholder(text);
  }

  getByText(text: string | RegExp, options?: { exact?: boolean }): Locator {
    return this.page.getByText(text, options);
  }

  locate(selector: string): Locator {
    return this.page.locator(selector);
  }

  // ── Clicks ─────────────────────────────────────────────────────────────────

  async click(locator: Locator, options?: Parameters<Locator['click']>[0]): Promise<void> {
    Logger.step(`Click: ${locator.toString()}`);
    await locator.click(options);
  }

  async clickByText(text: string): Promise<void> {
    Logger.step(`Click by text: "${text}"`);
    await this.page.getByText(text, { exact: true }).click();
  }

  async clickByTestId(testId: string): Promise<void> {
    Logger.step(`Click by test-id: "${testId}"`);
    await this.page.getByTestId(testId).click();
  }

  async doubleClick(locator: Locator): Promise<void> {
    Logger.step(`Double-click: ${locator.toString()}`);
    await locator.dblclick();
  }

  async rightClick(locator: Locator): Promise<void> {
    Logger.step(`Right-click: ${locator.toString()}`);
    await locator.click({ button: 'right' });
  }

  async clickAndWaitForNavigation(locator: Locator): Promise<void> {
    Logger.step(`Click and wait for navigation: ${locator.toString()}`);
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      locator.click(),
    ]);
  }

  async clickIfVisible(locator: Locator): Promise<boolean> {
    if (await locator.isVisible()) {
      await this.click(locator);
      return true;
    }
    return false;
  }

  async forceClick(locator: Locator): Promise<void> {
    Logger.step(`Force click: ${locator.toString()}`);
    await locator.click({ force: true });
  }

  // ── Typing / Input ─────────────────────────────────────────────────────────

  async fill(locator: Locator, value: string): Promise<void> {
    Logger.step(`Fill "${value}" → ${locator.toString()}`);
    await locator.fill(value);
  }

  async type(locator: Locator, value: string, delayMs = 50): Promise<void> {
    Logger.step(`Type "${value}" → ${locator.toString()}`);
    await locator.pressSequentially(value, { delay: delayMs });
  }

  async clearAndFill(locator: Locator, value: string): Promise<void> {
    Logger.step(`Clear & fill "${value}" → ${locator.toString()}`);
    await locator.clear();
    await locator.fill(value);
  }

  async clearInput(locator: Locator): Promise<void> {
    Logger.step(`Clear input: ${locator.toString()}`);
    await locator.clear();
  }

  async pressKey(locator: Locator, key: string): Promise<void> {
    Logger.step(`Press "${key}" on: ${locator.toString()}`);
    await locator.press(key);
  }

  async pressKeyboardShortcut(shortcut: string): Promise<void> {
    Logger.step(`Keyboard shortcut: ${shortcut}`);
    await this.page.keyboard.press(shortcut);
  }

  async uploadFile(locator: Locator, filePath: string | string[]): Promise<void> {
    Logger.step(`Upload file(s): ${filePath}`);
    await locator.setInputFiles(filePath);
  }

  // ── Dropdowns / Selects ───────────────────────────────────────────────────

  async selectByLabel(locator: Locator, label: string): Promise<void> {
    Logger.step(`Select label "${label}" → ${locator.toString()}`);
    await locator.selectOption({ label });
  }

  async selectByValue(locator: Locator, value: string): Promise<void> {
    Logger.step(`Select value "${value}" → ${locator.toString()}`);
    await locator.selectOption({ value });
  }

  async selectByIndex(locator: Locator, index: number): Promise<void> {
    Logger.step(`Select index ${index} → ${locator.toString()}`);
    await locator.selectOption({ index });
  }

  async getSelectedValue(locator: Locator): Promise<string> {
    return locator.inputValue();
  }

  // ── Checkboxes / Radios ───────────────────────────────────────────────────

  async check(locator: Locator): Promise<void> {
    Logger.step(`Check: ${locator.toString()}`);
    await locator.check();
  }

  async uncheck(locator: Locator): Promise<void> {
    Logger.step(`Uncheck: ${locator.toString()}`);
    await locator.uncheck();
  }

  async setCheckbox(locator: Locator, checked: boolean): Promise<void> {
    Logger.step(`Set checkbox to ${checked}: ${locator.toString()}`);
    if (checked) {
      await locator.check();
    } else {
      await locator.uncheck();
    }
  }

  // ── Hover / Focus ──────────────────────────────────────────────────────────

  async hover(locator: Locator): Promise<void> {
    Logger.step(`Hover: ${locator.toString()}`);
    await locator.hover();
  }

  async focus(locator: Locator): Promise<void> {
    Logger.step(`Focus: ${locator.toString()}`);
    await locator.focus();
  }

  async blur(locator: Locator): Promise<void> {
    Logger.step(`Blur: ${locator.toString()}`);
    await locator.blur();
  }

  async scrollIntoView(locator: Locator): Promise<void> {
    Logger.step(`Scroll into view: ${locator.toString()}`);
    await locator.scrollIntoViewIfNeeded();
  }

  // ── Scroll ─────────────────────────────────────────────────────────────────

  async scrollToTop(): Promise<void> {
    Logger.step('Scroll to top');
    await this.page.keyboard.press('Home');
  }

  async scrollToBottom(): Promise<void> {
    Logger.step('Scroll to bottom');
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  async scrollTo(x: number, y: number): Promise<void> {
    Logger.step(`Scroll to (${x}, ${y})`);
    await this.page.evaluate(([px, py]) => window.scrollTo(px, py), [x, y]);
  }

  // ── Drag & Drop ────────────────────────────────────────────────────────────

  async dragAndDrop(source: Locator, target: Locator): Promise<void> {
    Logger.step('Drag and drop');
    await source.dragTo(target);
  }

  // ── Waits ──────────────────────────────────────────────────────────────────

  async waitForVisible(locator: Locator, timeout?: number): Promise<void> {
    Logger.step(`Wait for visible: ${locator.toString()}`);
    await locator.waitFor({ state: 'visible', timeout });
  }

  async waitForHidden(locator: Locator, timeout?: number): Promise<void> {
    Logger.step(`Wait for hidden: ${locator.toString()}`);
    await locator.waitFor({ state: 'hidden', timeout });
  }

  async waitForAttached(locator: Locator, timeout?: number): Promise<void> {
    Logger.step(`Wait for attached: ${locator.toString()}`);
    await locator.waitFor({ state: 'attached', timeout });
  }

  async waitForDetached(locator: Locator, timeout?: number): Promise<void> {
    Logger.step(`Wait for detached: ${locator.toString()}`);
    await locator.waitFor({ state: 'detached', timeout });
  }

  async waitForNavigation(url?: string | RegExp): Promise<void> {
    Logger.step(`Wait for navigation${url ? ` to: ${url}` : ''}`);
    await this.page.waitForURL(url ?? /.*/, { waitUntil: 'domcontentloaded' });
  }

  async waitForNetworkIdle(): Promise<void> {
    Logger.step('Wait for network idle');
    await this.page.waitForLoadState('networkidle');
  }

  async waitForResponse(urlOrPredicate: string | RegExp): Promise<void> {
    Logger.step(`Wait for response: ${urlOrPredicate}`);
    await this.page.waitForResponse(urlOrPredicate);
  }

  async waitForMs(ms: number): Promise<void> {
    Logger.step(`Wait ${ms}ms`);
    await sleep(ms);
  }

  async waitForSelector(selector: string, timeout?: number): Promise<void> {
    Logger.step(`Wait for selector: ${selector}`);
    await this.page.waitForSelector(selector, { timeout });
  }

  // ── Get values ─────────────────────────────────────────────────────────────

  async getText(locator: Locator): Promise<string> {
    return (await locator.textContent()) ?? '';
  }

  async getAllTexts(locator: Locator): Promise<string[]> {
    return locator.allTextContents();
  }

  async getValue(locator: Locator): Promise<string> {
    return locator.inputValue();
  }

  async getAttribute(locator: Locator, attr: string): Promise<string | null> {
    return locator.getAttribute(attr);
  }

  async getInnerHTML(locator: Locator): Promise<string> {
    return locator.innerHTML();
  }

  async getCount(locator: Locator): Promise<number> {
    return locator.count();
  }

  async isVisible(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  async isEnabled(locator: Locator): Promise<boolean> {
    return locator.isEnabled();
  }

  async isChecked(locator: Locator): Promise<boolean> {
    return locator.isChecked();
  }

  async isDisabled(locator: Locator): Promise<boolean> {
    return locator.isDisabled();
  }

  // ── Alerts / Dialogs ───────────────────────────────────────────────────────

  async acceptDialog(): Promise<void> {
    Logger.step('Accept dialog');
    this.page.once('dialog', dialog => dialog.accept());
  }

  async dismissDialog(): Promise<void> {
    Logger.step('Dismiss dialog');
    this.page.once('dialog', dialog => dialog.dismiss());
  }

  async getDialogMessage(): Promise<string> {
    return new Promise(resolve => {
      this.page.once('dialog', dialog => {
        resolve(dialog.message());
        dialog.dismiss();
      });
    });
  }

  // ── Frames ─────────────────────────────────────────────────────────────────

  getFrame(nameOrUrl: string): FrameLocator {
    return this.page.frameLocator(`iframe[name="${nameOrUrl}"], iframe[src*="${nameOrUrl}"]`);
  }

  getFrameByIndex(index: number): FrameLocator {
    return this.page.frameLocator(`iframe >> nth=${index}`);
  }

  // ── Tabs / Windows ─────────────────────────────────────────────────────────

  async openNewTab(url: string): Promise<Page> {
    Logger.step(`Open new tab: ${url}`);
    const newPage = await this.page.context().newPage();
    await newPage.goto(url);
    return newPage;
  }

  async switchToNewTab(action: () => Promise<void>): Promise<Page> {
    Logger.step('Switch to new tab opened by action');
    const [newPage] = await Promise.all([
      this.page.context().waitForEvent('page'),
      action(),
    ]);
    await newPage.waitForLoadState();
    return newPage;
  }

  // ── Screenshots ────────────────────────────────────────────────────────────

  async takeScreenshot(name: string): Promise<void> {
    Logger.step(`Screenshot: ${name}`);
    await this.page.screenshot({ path: `test-results/screenshots/${name}.png`, fullPage: false });
  }

  async takeFullPageScreenshot(name: string): Promise<void> {
    Logger.step(`Full-page screenshot: ${name}`);
    await this.page.screenshot({ path: `test-results/screenshots/${name}-full.png`, fullPage: true });
  }

  // ── Clipboard ──────────────────────────────────────────────────────────────

  async getClipboardText(): Promise<string> {
    return this.page.evaluate(() => navigator.clipboard.readText());
  }

  // ── JavaScript execution ───────────────────────────────────────────────────

  async executeScript<T>(script: string | ((...args: unknown[]) => T), ...args: unknown[]): Promise<T> {
    Logger.step('Execute script');
    return this.page.evaluate(script as never, ...args);
  }

  // ── Local/Session Storage ──────────────────────────────────────────────────

  async setLocalStorage(key: string, value: string): Promise<void> {
    await this.page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, value]);
  }

  async getLocalStorage(key: string): Promise<string | null> {
    return this.page.evaluate(k => localStorage.getItem(k), key);
  }

  async clearLocalStorage(): Promise<void> {
    await this.page.evaluate(() => localStorage.clear());
  }

  // ── Cookies ────────────────────────────────────────────────────────────────

  async getCookies(): Promise<{ name: string; value: string }[]> {
    return this.page.context().cookies();
  }

  async clearCookies(): Promise<void> {
    Logger.step('Clear all cookies');
    await this.page.context().clearCookies();
  }

  // ── Page info ──────────────────────────────────────────────────────────────

  getUrl(): string {
    return this.page.url();
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  // ── Network intercept ──────────────────────────────────────────────────────

  async mockRoute(urlPattern: string | RegExp, body: unknown, status = 200): Promise<void> {
    Logger.step(`Mock route: ${urlPattern}`);
    await this.page.route(urlPattern, route =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
      })
    );
  }

  async abortRoute(urlPattern: string | RegExp): Promise<void> {
    Logger.step(`Abort route: ${urlPattern}`);
    await this.page.route(urlPattern, route => route.abort());
  }

  async interceptRequest(
    urlPattern: string | RegExp,
    modifier: (headers: Record<string, string>) => Record<string, string>
  ): Promise<void> {
    await this.page.route(urlPattern, async route => {
      const headers = modifier({ ...route.request().headers() });
      await route.continue({ headers });
    });
  }

  // ── Table helpers ─────────────────────────────────────────────────────────

  async getTableRowCount(tableLocator: Locator): Promise<number> {
    return tableLocator.locator('tr').count();
  }

  async getTableCellText(tableLocator: Locator, row: number, col: number): Promise<string> {
    const cell = tableLocator.locator('tr').nth(row).locator('td, th').nth(col);
    return (await cell.textContent()) ?? '';
  }

  async getTableColumnValues(tableLocator: Locator, colIndex: number): Promise<string[]> {
    const rows = tableLocator.locator('tr');
    const count = await rows.count();
    const values: string[] = [];
    for (let i = 0; i < count; i++) {
      const cell = rows.nth(i).locator('td, th').nth(colIndex);
      if (await cell.count() > 0) {
        values.push((await cell.textContent()) ?? '');
      }
    }
    return values;
  }

  async findTableRowByText(tableLocator: Locator, text: string): Promise<Locator> {
    return tableLocator.locator('tr').filter({ hasText: text });
  }

  // ── Assertions (inline conveniences) ──────────────────────────────────────

  async assertVisible(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();
  }

  async assertHidden(locator: Locator): Promise<void> {
    await expect(locator).toBeHidden();
  }

  async assertText(locator: Locator, text: string | RegExp): Promise<void> {
    await expect(locator).toHaveText(text);
  }

  async assertContainsText(locator: Locator, text: string): Promise<void> {
    await expect(locator).toContainText(text);
  }

  async assertUrl(url: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(url);
  }

  async assertTitle(title: string | RegExp): Promise<void> {
    await expect(this.page).toHaveTitle(title);
  }
}
