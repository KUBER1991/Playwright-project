import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import * as fs from 'fs';
import * as path from 'path';
import { ApiResponse } from '../clients/BaseApiClient';
import { resolvePath, coerce } from '../utils/jsonPath';

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

/**
 * Generic validation class. ALL response assertions live here so
 * step definitions stay thin and every check is reusable.
 * Extend this class instead of writing expect() logic inside steps.
 */
export class ResponseValidator {
  constructor(private readonly response: ApiResponse) {
    if (!response) throw new Error('No response captured yet — send a request first.');
  }

  static of(response?: ApiResponse): ResponseValidator {
    if (!response) throw new Error('No response captured yet — send a request first.');
    return new ResponseValidator(response);
  }

  private fail(message: string): never {
    const preview = this.response.raw?.slice(0, 800);
    throw new Error(`${message}\n--- Response (${this.response.status}) preview ---\n${preview}`);
  }

  assertStatus(expected: number): this {
    if (this.response.status !== expected) {
      this.fail(`Expected status ${expected} but got ${this.response.status} ${this.response.statusText}`);
    }
    return this;
  }

  assertStatusIn(expected: number[]): this {
    if (!expected.includes(this.response.status)) {
      this.fail(`Expected status in [${expected.join(', ')}] but got ${this.response.status}`);
    }
    return this;
  }

  assertAttributeEquals(pathExpr: string, expected: unknown): this {
    const actual = resolvePath(this.response.body, pathExpr);
    const exp = typeof expected === 'string' ? coerce(expected) : expected;
    // eslint-disable-next-line eqeqeq
    const equal = typeof exp === 'object'
      ? JSON.stringify(actual) === JSON.stringify(exp)
      : String(actual) === String(exp);
    if (!equal) {
      this.fail(`Attribute "${pathExpr}" expected ${JSON.stringify(exp)} but was ${JSON.stringify(actual)}`);
    }
    return this;
  }

  assertAttributeExists(pathExpr: string): this {
    const actual = resolvePath(this.response.body, pathExpr);
    if (actual === undefined || actual === null) {
      this.fail(`Attribute "${pathExpr}" was expected to exist but is ${actual}`);
    }
    return this;
  }

  assertAttributeNotExists(pathExpr: string): this {
    const actual = resolvePath(this.response.body, pathExpr);
    if (actual !== undefined && actual !== null) {
      this.fail(`Attribute "${pathExpr}" was expected to be absent but is ${JSON.stringify(actual)}`);
    }
    return this;
  }

  assertAttributeContains(pathExpr: string, expected: string): this {
    const actual = resolvePath(this.response.body, pathExpr);
    if (typeof actual === 'string') {
      if (!actual.includes(expected)) this.fail(`Attribute "${pathExpr}" ("${actual}") does not contain "${expected}"`);
    } else if (Array.isArray(actual)) {
      const exp = coerce(expected);
      const found = actual.some(v => String(v) === String(exp) || JSON.stringify(v) === JSON.stringify(exp));
      if (!found) this.fail(`Array "${pathExpr}" does not contain ${JSON.stringify(exp)}`);
    } else {
      this.fail(`Attribute "${pathExpr}" is neither string nor array (was ${typeof actual})`);
    }
    return this;
  }

  assertArrayLength(pathExpr: string, expected: number): this {
    const actual = resolvePath(this.response.body, pathExpr);
    if (!Array.isArray(actual)) this.fail(`Attribute "${pathExpr}" is not an array`);
    if ((actual as unknown[]).length !== expected) {
      this.fail(`Array "${pathExpr}" expected length ${expected} but was ${(actual as unknown[]).length}`);
    }
    return this;
  }

  assertAttributeType(pathExpr: string, expectedType: 'string' | 'number' | 'boolean' | 'object' | 'array'): this {
    const actual = resolvePath(this.response.body, pathExpr);
    const actualType = Array.isArray(actual) ? 'array' : typeof actual;
    if (actualType !== expectedType) {
      this.fail(`Attribute "${pathExpr}" expected type ${expectedType} but was ${actualType}`);
    }
    return this;
  }

  assertHeaderEquals(name: string, expected: string): this {
    const actual = this.response.headers[name.toLowerCase()];
    if (actual === undefined) this.fail(`Header "${name}" not present. Headers: ${Object.keys(this.response.headers).join(', ')}`);
    if (!actual.includes(expected)) this.fail(`Header "${name}" expected to contain "${expected}" but was "${actual}"`);
    return this;
  }

  assertResponseTimeUnder(maxMs: number): this {
    if (this.response.durationMs > maxMs) {
      this.fail(`Response took ${this.response.durationMs} ms which exceeds the ${maxMs} ms budget`);
    }
    return this;
  }

  /** Validates the parsed body against a JSON schema file under test-data/schemas/. */
  assertMatchesSchema(schemaFile: string): this {
    const schemaPath = path.isAbsolute(schemaFile)
      ? schemaFile
      : path.resolve(process.cwd(), 'test-data', 'schemas', schemaFile);
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
    const validate = ajv.compile(schema);
    if (!validate(this.response.body)) {
      this.fail(`Schema validation failed (${schemaFile}):\n${ajv.errorsText(validate.errors, { separator: '\n' })}`);
    }
    return this;
  }

  /** GraphQL helper: fails if the response carries an "errors" array. */
  assertNoGraphQLErrors(): this {
    const errors = resolvePath(this.response.body, 'errors');
    if (Array.isArray(errors) && errors.length > 0) {
      this.fail(`GraphQL errors returned:\n${JSON.stringify(errors, null, 2)}`);
    }
    return this;
  }

  /** SOAP helper: fails if the parsed envelope contains a Fault. */
  assertNoSoapFault(): this {
    const fault = resolvePath(this.response.body, 'Envelope.Body.Fault');
    if (fault !== undefined) {
      this.fail(`SOAP Fault returned:\n${JSON.stringify(fault, null, 2)}`);
    }
    return this;
  }

  /** Extracts an attribute value (used by "store" steps). */
  extract(pathExpr: string): unknown {
    const value = resolvePath(this.response.body, pathExpr);
    if (value === undefined) {
      this.fail(`Cannot store attribute "${pathExpr}" — it does not exist in the response`);
    }
    return value;
  }
}
