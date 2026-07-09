/**
 * GENERIC UI ACTION STEPS — reusable for every web application.
 * Element names resolve through page objects (src/pages/), so NO
 * selectors ever appear in feature files. Values support {{key}} and
 * ${ENV_VAR} interpolation. Do NOT duplicate these; new interaction
 * pattern = one method in src/ui/UIActions.ts + one thin step here.
 */
import { Given, When, Then } from '@cucumber/cucumber';
import { ApiWorld } from '../support/world';

Given('I open the {string} web application', async function (this: ApiWorld, systemName: string) {
  await this.openWebApp(systemName);
});

When('I navigate to the {string} page', async function (this: ApiWorld, pageName: string) {
  const pageObject = this.usePage(pageName);
  await this.ui().goto(pageObject.path);
});

// Sets page context without navigating (e.g. after the app itself redirects)
Given('I am on the {string} page', function (this: ApiWorld, pageName: string) {
  this.usePage(pageName);
});

When('I click the {string} element', async function (this: ApiWorld, el: string) {
  await this.ui().click(this.element(el));
});

When('I double-click the {string} element', async function (this: ApiWorld, el: string) {
  await this.ui().doubleClick(this.element(el));
});

When('I fill the {string} field with {string}', async function (this: ApiWorld, el: string, value: string) {
  await this.ui().fill(this.element(el), this.resolve(value));
});

When('I select the option {string} in the {string} dropdown', async function (this: ApiWorld, value: string, el: string) {
  await this.ui().selectOption(this.element(el), this.resolve(value));
});

When('I check the {string} checkbox', async function (this: ApiWorld, el: string) {
  await this.ui().check(this.element(el));
});

When('I uncheck the {string} checkbox', async function (this: ApiWorld, el: string) {
  await this.ui().uncheck(this.element(el));
});

When('I hover over the {string} element', async function (this: ApiWorld, el: string) {
  await this.ui().hover(this.element(el));
});

When('I press the {string} key', async function (this: ApiWorld, key: string) {
  await this.ui().pressKey(key);
});

When('I wait for the {string} element to be visible', async function (this: ApiWorld, el: string) {
  await this.ui().waitForVisible(this.element(el));
});

When('I wait for the {string} element to disappear', async function (this: ApiWorld, el: string) {
  await this.ui().waitForHidden(this.element(el));
});

When('I take a screenshot named {string}', async function (this: ApiWorld, name: string) {
  await this.ui().screenshot(this.resolve(name));
});

// UI -> DataStore chaining: assert UI values via API (and vice versa)
Then('I store the text of the {string} element as {string}', async function (this: ApiWorld, el: string, key: string) {
  this.dataStore.set(key, await this.ui().text(this.element(el)));
});

Then('I store the value of the {string} field as {string}', async function (this: ApiWorld, el: string, key: string) {
  this.dataStore.set(key, await this.ui().inputValue(this.element(el)));
});
