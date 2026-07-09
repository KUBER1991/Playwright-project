/**
 * GENERIC UI VALIDATION STEPS — one thin step per UIValidator function.
 * All assertions auto-wait (Playwright expect), so no manual sleeps.
 */
import { Then } from '@cucumber/cucumber';
import { ApiWorld } from '../support/world';
import { UIValidator } from '../../src/validation/UIValidator';

Then('the {string} element should be visible', async function (this: ApiWorld, el: string) {
  await UIValidator.of(this.page()).assertVisible(this.element(el));
});

Then('the {string} element should not be visible', async function (this: ApiWorld, el: string) {
  await UIValidator.of(this.page()).assertHidden(this.element(el));
});

Then('the {string} element should be enabled', async function (this: ApiWorld, el: string) {
  await UIValidator.of(this.page()).assertEnabled(this.element(el));
});

Then('the {string} element should be disabled', async function (this: ApiWorld, el: string) {
  await UIValidator.of(this.page()).assertDisabled(this.element(el));
});

Then('the {string} checkbox should be checked', async function (this: ApiWorld, el: string) {
  await UIValidator.of(this.page()).assertChecked(this.element(el));
});

Then('the {string} element should have text {string}', async function (this: ApiWorld, el: string, expected: string) {
  await UIValidator.of(this.page()).assertTextEquals(this.element(el), this.resolve(expected));
});

Then('the {string} element should contain text {string}', async function (this: ApiWorld, el: string, expected: string) {
  await UIValidator.of(this.page()).assertTextContains(this.element(el), this.resolve(expected));
});

Then('the {string} field should have value {string}', async function (this: ApiWorld, el: string, expected: string) {
  await UIValidator.of(this.page()).assertValueEquals(this.element(el), this.resolve(expected));
});

Then('there should be {int} {string} elements', async function (this: ApiWorld, count: number, el: string) {
  await UIValidator.of(this.page()).assertCount(this.element(el), count);
});

Then('the page title should contain {string}', async function (this: ApiWorld, expected: string) {
  await UIValidator.of(this.page()).assertTitleContains(this.resolve(expected));
});

Then('the current URL should contain {string}', async function (this: ApiWorld, expected: string) {
  await UIValidator.of(this.page()).assertUrlContains(this.resolve(expected));
});
