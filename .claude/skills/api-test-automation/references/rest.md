# REST APIs (SYSTEM_A, SYSTEM_B, and any REST system)

Client: `RestClient` (extends `BaseApiClient`). Selected automatically
when the system's `type` is `rest` in `test-data/systems.json`.

## Typical scenario shape
```gherkin
Given I am working with the "SYSTEM_A" system
And I set request headers:
  | Content-Type | application/json |
And I set query parameters:
  | page | 1 |
And I set the request body:
  """
  { "name": "Jane" }
  """
When I send a "POST" request to "/api/v1/customers"
Then the response status code should be 201
And the response should match the JSON schema "customer.schema.json"
```

## Notes
- Auth headers (bearer/basic/apiKey) are attached automatically from the
  system config — do NOT add Authorization headers in feature files.
- All HTTP methods are supported by the single `When I send a "<METHOD>"
  request to "<path>"` step.
- Response bodies with a JSON content type are parsed automatically;
  attribute paths use lodash syntax: `data.items[0].id`.
- For large payloads use `I load the request body from file "x.json"`;
  files support `{{key}}` / `${ENV}` interpolation.

## Adding a new REST system
1. Add an entry in `test-data/systems.json` (type `rest`, `baseUrlEnv`, auth).
2. Add the env vars to `.env.example` and the `env:` block in
   `.github/workflows/api-tests.yml` (mapped from GitHub secrets).
3. No TypeScript changes needed.
