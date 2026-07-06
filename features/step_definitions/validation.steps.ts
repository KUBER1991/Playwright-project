/**
 * GENERIC VALIDATION STEPS — one thin step per ResponseValidator function.
 * Works identically for REST, GraphQL and SOAP (SOAP XML is parsed to an
 * object, so "Envelope.Body.X.Y" paths just work).
 */
import { Then, DataTable } from '@cucumber/cucumber';
import { ApiWorld } from '../support/world';
import { ResponseValidator } from '../../src/validation/ResponseValidator';

Then('the response status code should be {int}', function (this: ApiWorld, status: number) {
  ResponseValidator.of(this.response).assertStatus(status);
});

Then('the response status code should be one of {string}', function (this: ApiWorld, list: string) {
  const codes = list.split(',').map(s => Number(s.trim()));
  ResponseValidator.of(this.response).assertStatusIn(codes);
});

Then('the response attribute {string} should equal {string}', function (this: ApiWorld, pathExpr: string, expected: string) {
  ResponseValidator.of(this.response).assertAttributeEquals(pathExpr, this.resolve(expected));
});

Then('the response attribute {string} should exist', function (this: ApiWorld, pathExpr: string) {
  ResponseValidator.of(this.response).assertAttributeExists(pathExpr);
});

Then('the response attribute {string} should not exist', function (this: ApiWorld, pathExpr: string) {
  ResponseValidator.of(this.response).assertAttributeNotExists(pathExpr);
});

Then('the response attribute {string} should contain {string}', function (this: ApiWorld, pathExpr: string, expected: string) {
  ResponseValidator.of(this.response).assertAttributeContains(pathExpr, this.resolve(expected));
});

Then('the response attribute {string} should have length {int}', function (this: ApiWorld, pathExpr: string, len: number) {
  ResponseValidator.of(this.response).assertArrayLength(pathExpr, len);
});

Then('the response attribute {string} should be of type {string}', function (this: ApiWorld, pathExpr: string, type: string) {
  ResponseValidator.of(this.response).assertAttributeType(pathExpr, type as never);
});

Then('the response header {string} should contain {string}', function (this: ApiWorld, name: string, expected: string) {
  ResponseValidator.of(this.response).assertHeaderEquals(name, expected);
});

Then('the response time should be under {int} ms', function (this: ApiWorld, maxMs: number) {
  ResponseValidator.of(this.response).assertResponseTimeUnder(maxMs);
});

Then('the response should match the JSON schema {string}', function (this: ApiWorld, schemaFile: string) {
  ResponseValidator.of(this.response).assertMatchesSchema(schemaFile);
});

Then('the response should contain the attributes:', function (this: ApiWorld, table: DataTable) {
  const validator = ResponseValidator.of(this.response);
  for (const [pathExpr, expected] of table.raw()) {
    validator.assertAttributeEquals(pathExpr, this.resolve(expected));
  }
});

// String variant so the expected status can come from test data: "{{expectedStatus}}"
Then('the response status code should be {string}', function (this: ApiWorld, expected: string) {
  ResponseValidator.of(this.response).assertStatus(Number(this.resolve(expected)));
});
