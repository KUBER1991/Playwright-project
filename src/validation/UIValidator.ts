import { expect, Page } from '@playwright/test';

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * ALL generic UI validations live here — the web-side mirror of
 * ResponseValidator. Uses Playwright's auto-waiting expect(), so every
 * assertion retries until UI_TIMEOUT_MS before failing.
 * New assertion? Add ONE method here + ONE thin step in
 * features/step_definitions/ui.validation.steps.ts.
 */
export class UIValidator {
  constructor(private readonly page: Page) {}

  static of(page?: Page): UIValidator {
    if (!page) {
      throw new Error('No browser page open — start with: Given I open the "<SYSTEM>" web application');
    }
    return new UIValidator(page);
  }

  private loc(selector: string) {
    return this.page.locator(selector);
  }

  async assertVisible(selector: string): Promise<void> {
    await expect(this.loc(selector)).toBeVisible();
  }

  async assertHidden(selector: string): Promise<void> {
    await expect(this.loc(selector)).toBeHidden();
  }

  async assertEnabled(selector: string): Promise<void> {
    await expect(this.loc(selector)).toBeEnabled();
  }

  async assertDisabled(selector: string): Promise<void> {
    await expect(this.loc(selector)).toBeDisabled();
  }

  async assertChecked(selector: string): Promise<void> {
    await expect(this.loc(selector)).toBeChecked();
  }

  async assertTextEquals(selector: string, expected: string): Promise<void> {
    await expect(this.loc(selector)).toHaveText(expected);
  }

  async assertTextContains(selector: string, expected: string): Promise<void> {
    await expect(this.loc(selector)).toContainText(expected);
  }

  async assertValueEquals(selector: string, expected: string): Promise<void> {
    await expect(this.loc(selector)).toHaveValue(expected);
  }

  async assertCount(selector: string, expected: number): Promise<void> {
    await expect(this.loc(selector)).toHaveCount(expected);
  }

  async assertTitleContains(expected: string): Promise<void> {
    await expect(this.page).toHaveTitle(new RegExp(escapeRegex(expected)));
  }

  async assertUrlContains(expected: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(escapeRegex(expected)));
  }
}
