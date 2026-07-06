/**
 * GENERIC REQUEST STEPS — reusable for every REST/GraphQL/SOAP test.
 * Do NOT duplicate these; if a new phrasing is needed, add a thin alias
 * that delegates to the same World methods.
 */
import { Given, When, DataTable } from '@cucumber/cucumber';
import * as fs from 'fs';
import * as path from 'path';
import { ApiWorld } from '../support/world';
import { HttpMethod } from '../../src/clients/BaseApiClient';

Given('I am working with the {string} system', function (this: ApiWorld, systemName: string) {
  this.useSystem(systemName);
});

Given('I set request headers:', function (this: ApiWorld, table: DataTable) {
  for (const [key, value] of table.raw()) {
    this.headers[key] = this.resolve(value);
  }
});

Given('I set query parameters:', function (this: ApiWorld, table: DataTable) {
  for (const [key, value] of table.raw()) {
    this.queryParams[key] = this.resolve(value);
  }
});

Given('I set the request body:', function (this: ApiWorld, docString: string) {
  const resolved = this.resolve(docString);
  try {
    this.requestBody = JSON.parse(resolved);
    this.requestText = undefined;
  } catch {
    this.requestText = resolved;
    this.requestBody = undefined;
  }
});

Given('I load the request body from file {string}', function (this: ApiWorld, file: string) {
  const filePath = path.isAbsolute(file) ? file : path.resolve(process.cwd(), 'test-data', 'payloads', file);
  const raw = this.resolve(fs.readFileSync(filePath, 'utf-8'));
  try {
    this.requestBody = JSON.parse(raw);
    this.requestText = undefined;
  } catch {
    this.requestText = raw;
    this.requestBody = undefined;
  }
});

When('I send a {string} request to {string}', async function (this: ApiWorld, method: string, rawPath: string) {
  const resolvedPath = this.resolve(rawPath);
  this.response = await this.client().send(method.toUpperCase() as HttpMethod, resolvedPath, {
    headers: this.headers,
    params: this.queryParams,
    data: this.requestBody,
    text: this.requestText
  });
});
