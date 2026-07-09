/**
 * GENERIC DATA-CHAINING STEPS — power hybrid test cases such as
 * "create in SYSTEM_A, then validate the same attributes in SYSTEM_B".
 * Values live in the scenario's DataStore (a Map) and can be referenced
 * anywhere as {{key}} (paths, headers, bodies, queries, envelopes).
 */
import { Given, Then, DataTable } from '@cucumber/cucumber';
import { ApiWorld } from '../support/world';
import { ResponseValidator } from '../../src/validation/ResponseValidator';

Then('I store the response attribute {string} as {string}', function (this: ApiWorld, pathExpr: string, key: string) {
  const value = ResponseValidator.of(this.response).extract(pathExpr);
  this.dataStore.set(key, value);
});

Then('I store the response attributes:', function (this: ApiWorld, table: DataTable) {
  const validator = ResponseValidator.of(this.response);
  for (const [pathExpr, key] of table.raw()) {
    this.dataStore.set(key, validator.extract(pathExpr));
  }
});

Given('I store the value {string} as {string}', function (this: ApiWorld, value: string, key: string) {
  this.dataStore.set(key, this.resolve(value));
});

Then(
  'the response attribute {string} should equal the stored value {string}',
  function (this: ApiWorld, pathExpr: string, key: string) {
    const expected = this.dataStore.get(key);
    ResponseValidator.of(this.response).assertAttributeEquals(pathExpr, expected as never);
  }
);

Then(
  'the stored value {string} should equal the stored value {string}',
  function (this: ApiWorld, keyA: string, keyB: string) {
    const a = this.dataStore.get(keyA);
    const b = this.dataStore.get(keyB);
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      throw new Error(`Stored "${keyA}" (${JSON.stringify(a)}) != stored "${keyB}" (${JSON.stringify(b)})`);
    }
  }
);
