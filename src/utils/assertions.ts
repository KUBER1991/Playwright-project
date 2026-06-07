import { expect, type Locator, type Page, type APIResponse } from '@playwright/test';
import { Logger } from './logger';

// ─────────────────────────────────────────────────────────────────────────────
// UI Assertions
// ─────────────────────────────────────────────────────────────────────────────

export const UIAssertions = {
  /** Assert element is visible */
  async isVisible(locator: Locator, message?: string): Promise<void> {
    Logger.step(`Assert visible: ${message ?? locator.toString()}`);
    await expect(locator, message).toBeVisible();
  },

  /** Assert element is hidden */
  async isHidden(locator: Locator, message?: string): Promise<void> {
    Logger.step(`Assert hidden: ${message ?? locator.toString()}`);
    await expect(locator, message).toBeHidden();
  },

  /** Assert element is enabled */
  async isEnabled(locator: Locator, message?: string): Promise<void> {
    Logger.step(`Assert enabled: ${message ?? locator.toString()}`);
    await expect(locator, message).toBeEnabled();
  },

  /** Assert element is disabled */
  async isDisabled(locator: Locator, message?: string): Promise<void> {
    Logger.step(`Assert disabled: ${message ?? locator.toString()}`);
    await expect(locator, message).toBeDisabled();
  },

  /** Assert element is checked (checkbox/radio) */
  async isChecked(locator: Locator, message?: string): Promise<void> {
    Logger.step(`Assert checked: ${message ?? locator.toString()}`);
    await expect(locator, message).toBeChecked();
  },

  /** Assert element is unchecked */
  async isUnchecked(locator: Locator, message?: string): Promise<void> {
    Logger.step(`Assert unchecked: ${message ?? locator.toString()}`);
    await expect(locator, message).not.toBeChecked();
  },

  /** Assert exact text content */
  async hasText(locator: Locator, text: string, message?: string): Promise<void> {
    Logger.step(`Assert text "${text}": ${message ?? locator.toString()}`);
    await expect(locator, message).toHaveText(text);
  },

  /** Assert text contains substring */
  async containsText(locator: Locator, text: string, message?: string): Promise<void> {
    Logger.step(`Assert contains text "${text}": ${message ?? locator.toString()}`);
    await expect(locator, message).toContainText(text);
  },

  /** Assert input value */
  async hasValue(locator: Locator, value: string, message?: string): Promise<void> {
    Logger.step(`Assert value "${value}": ${message ?? locator.toString()}`);
    await expect(locator, message).toHaveValue(value);
  },

  /** Assert element count */
  async hasCount(locator: Locator, count: number, message?: string): Promise<void> {
    Logger.step(`Assert count ${count}: ${message ?? locator.toString()}`);
    await expect(locator, message).toHaveCount(count);
  },

  /** Assert element has CSS class */
  async hasClass(locator: Locator, className: string, message?: string): Promise<void> {
    Logger.step(`Assert class "${className}": ${message ?? locator.toString()}`);
    await expect(locator, message).toHaveClass(new RegExp(className));
  },

  /** Assert element attribute */
  async hasAttribute(locator: Locator, attr: string, value: string | RegExp, message?: string): Promise<void> {
    Logger.step(`Assert attr [${attr}="${value}"]: ${message ?? locator.toString()}`);
    await expect(locator, message).toHaveAttribute(attr, value);
  },

  /** Assert element CSS property */
  async hasCssProperty(locator: Locator, prop: string, value: string, message?: string): Promise<void> {
    Logger.step(`Assert CSS ${prop}="${value}": ${message ?? locator.toString()}`);
    await expect(locator, message).toHaveCSS(prop, value);
  },

  /** Assert page URL */
  async pageUrlContains(page: Page, urlPart: string): Promise<void> {
    Logger.step(`Assert URL contains "${urlPart}"`);
    await expect(page).toHaveURL(new RegExp(urlPart));
  },

  /** Assert exact page URL */
  async pageUrlEquals(page: Page, url: string | RegExp): Promise<void> {
    Logger.step(`Assert URL equals "${url}"`);
    await expect(page).toHaveURL(url);
  },

  /** Assert page title */
  async pageTitleContains(page: Page, title: string): Promise<void> {
    Logger.step(`Assert title contains "${title}"`);
    await expect(page).toHaveTitle(new RegExp(title));
  },

  /** Assert element is in viewport */
  async isInViewport(locator: Locator, message?: string): Promise<void> {
    Logger.step(`Assert in viewport: ${message ?? locator.toString()}`);
    await expect(locator, message).toBeInViewport();
  },

  /** Assert element is focused */
  async isFocused(locator: Locator, message?: string): Promise<void> {
    Logger.step(`Assert focused: ${message ?? locator.toString()}`);
    await expect(locator, message).toBeFocused();
  },

  /** Assert element does NOT exist in DOM */
  async doesNotExist(locator: Locator, message?: string): Promise<void> {
    Logger.step(`Assert not attached: ${message ?? locator.toString()}`);
    await expect(locator, message).not.toBeAttached();
  },

  /** Assert list of texts */
  async hasTexts(locator: Locator, texts: string[], message?: string): Promise<void> {
    Logger.step(`Assert texts list: ${message ?? locator.toString()}`);
    await expect(locator, message).toHaveText(texts);
  },

  /** Assert input placeholder */
  async hasPlaceholder(locator: Locator, placeholder: string, message?: string): Promise<void> {
    Logger.step(`Assert placeholder "${placeholder}"`);
    await expect(locator, message).toHaveAttribute('placeholder', placeholder);
  },

  /** Assert screenshot (visual regression) */
  async matchesSnapshot(locator: Locator, name: string): Promise<void> {
    Logger.step(`Assert screenshot: ${name}`);
    await expect(locator).toHaveScreenshot(`${name}.png`);
  },
};


// ─────────────────────────────────────────────────────────────────────────────
// API Assertions
// ─────────────────────────────────────────────────────────────────────────────

export const ApiAssertions = {
  /** Assert HTTP status code */
  async statusCode(response: APIResponse, expected: number): Promise<void> {
    Logger.step(`Assert status ${expected}`);
    expect(response.status(), `Expected status ${expected} but got ${response.status()}`).toBe(expected);
  },

  /** Assert status is OK (2xx) */
  async isOk(response: APIResponse): Promise<void> {
    Logger.step('Assert response is OK (2xx)');
    expect(response.ok(), `Expected 2xx status but got ${response.status()}`).toBeTruthy();
  },

  /** Assert response body contains key */
  async bodyHasKey<T extends object>(body: T, key: keyof T): Promise<void> {
    Logger.step(`Assert body has key "${String(key)}"`);
    expect(body).toHaveProperty(String(key));
  },

  /** Assert exact field value */
  async fieldEquals<T extends object>(body: T, key: keyof T, expected: unknown): Promise<void> {
    Logger.step(`Assert body.${String(key)} === ${JSON.stringify(expected)}`);
    expect(body[key]).toEqual(expected);
  },

  /** Assert field value contains string */
  async fieldContains(body: Record<string, unknown>, key: string, expected: string): Promise<void> {
    Logger.step(`Assert body.${key} contains "${expected}"`);
    expect(String(body[key])).toContain(expected);
  },

  /** Assert response header */
  async hasHeader(response: APIResponse, header: string, value?: string): Promise<void> {
    Logger.step(`Assert header "${header}"`);
    const headerValue = response.headers()[header.toLowerCase()];
    expect(headerValue, `Expected header "${header}" to exist`).toBeDefined();
    if (value) {
      expect(headerValue).toContain(value);
    }
  },

  /** Assert content-type is JSON */
  async isJson(response: APIResponse): Promise<void> {
    Logger.step('Assert content-type is application/json');
    await ApiAssertions.hasHeader(response, 'content-type', 'application/json');
  },

  /** Assert array field length */
  async arrayLength(body: Record<string, unknown>, key: string, expected: number): Promise<void> {
    Logger.step(`Assert body.${key}.length === ${expected}`);
    const arr = body[key];
    expect(Array.isArray(arr), `${key} is not an array`).toBeTruthy();
    expect((arr as unknown[]).length).toBe(expected);
  },

  /** Assert array field is non-empty */
  async arrayNotEmpty(body: Record<string, unknown>, key: string): Promise<void> {
    Logger.step(`Assert body.${key} is not empty`);
    const arr = body[key];
    expect(Array.isArray(arr), `${key} is not an array`).toBeTruthy();
    expect((arr as unknown[]).length).toBeGreaterThan(0);
  },

  /** Assert response time is under threshold */
  async responseTimeBelow(responseTime: number, thresholdMs: number): Promise<void> {
    Logger.step(`Assert response time ${responseTime}ms < ${thresholdMs}ms`);
    expect(responseTime, `Response time ${responseTime}ms exceeded ${thresholdMs}ms`).toBeLessThan(thresholdMs);
  },

  /** Assert schema shape (duck-type check on required keys) */
  async matchesSchema<T extends object>(body: T, requiredKeys: (keyof T)[]): Promise<void> {
    Logger.step(`Assert schema has keys: ${requiredKeys.map(String).join(', ')}`);
    for (const key of requiredKeys) {
      expect(body, `Missing key "${String(key)}"`).toHaveProperty(String(key));
    }
  },
};
