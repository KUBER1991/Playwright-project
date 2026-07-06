/** GENERIC GraphQL STEPS (backend system A and any future GraphQL system). */
import { When, Then } from '@cucumber/cucumber';
import { ApiWorld } from '../support/world';
import { ResponseValidator } from '../../src/validation/ResponseValidator';

When('I send a GraphQL query:', async function (this: ApiWorld, query: string) {
  this.response = await this.graphqlClient().query(this.resolve(query), undefined, this.headers);
});

When('I send a GraphQL query with variables:', async function (this: ApiWorld, docString: string) {
  // Doc string is JSON: { "query": "...", "variables": { ... } }
  const payload = JSON.parse(this.resolve(docString));
  this.response = await this.graphqlClient().query(payload.query, payload.variables, this.headers);
});

Then('the response should have no GraphQL errors', function (this: ApiWorld) {
  ResponseValidator.of(this.response).assertNoGraphQLErrors();
});
