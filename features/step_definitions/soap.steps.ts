/** GENERIC SOAP STEPS (SYSTEM_C and any future SOAP system). */
import { When, Then } from '@cucumber/cucumber';
import * as fs from 'fs';
import * as path from 'path';
import { ApiWorld } from '../support/world';
import { ResponseValidator } from '../../src/validation/ResponseValidator';

When(
  'I send a SOAP request to {string} with action {string} and envelope:',
  async function (this: ApiWorld, soapPath: string, action: string, envelope: string) {
    this.response = await this.soapClient().call(this.resolve(soapPath), action, this.resolve(envelope), this.headers);
  }
);

When(
  'I send a SOAP request to {string} with action {string} using envelope file {string}',
  async function (this: ApiWorld, soapPath: string, action: string, file: string) {
    const filePath = path.isAbsolute(file) ? file : path.resolve(process.cwd(), 'test-data', 'payloads', file);
    const envelope = this.resolve(fs.readFileSync(filePath, 'utf-8'));
    this.response = await this.soapClient().call(this.resolve(soapPath), action, envelope, this.headers);
  }
);

Then('the response should have no SOAP fault', function (this: ApiWorld) {
  ResponseValidator.of(this.response).assertNoSoapFault();
});
