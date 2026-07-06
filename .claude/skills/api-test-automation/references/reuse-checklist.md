# Reuse Checklist (mandatory before creating anything new)

Work through this list top-to-bottom. Only create something new when
every earlier option fails.

1. **Does an existing generic step already say it?**
   Search: `grep -rn "<phrase>" features/step_definitions/`
   The full catalog is below — most test cases need only these.
2. **Can an existing step express it with different data?**
   Prefer new data (table rows, doc strings, payload files) over new code.
3. **Is it a new assertion?** Add ONE method to
   `src/validation/ResponseValidator.ts` + ONE thin step in
   `validation.steps.ts`. Never inline assertion logic in a step.
4. **Is it a new HTTP pattern?** Extend `BaseApiClient` or the protocol
   client — never call fetch/axios directly from a step.
5. **Is it a new system?** Add an entry to `test-data/systems.json` and
   the env var to `.env.example` + the pipeline `env:` block. No code.
6. **Is it a reporting need?** Use the built-in HTML/JSON formatters and
   `scripts/report-summary.js`. Do not add a reporting library.

When you DO create something new, note in your final chat report what
you created and why nothing existing could be reused.

## Generic step catalog

### Setup / request (api.steps.ts)
- `Given I am working with the "<SYSTEM>" system`
- `Given I set request headers:` (table `| name | value |`)
- `Given I set query parameters:` (table)
- `Given I set the request body:` (doc string, JSON or raw)
- `Given I load the request body from file "<file>"` (from test-data/payloads)
- `When I send a "<METHOD>" request to "<path>"` (GET/POST/PUT/PATCH/DELETE/HEAD/OPTIONS)

### GraphQL (graphql.steps.ts)
- `When I send a GraphQL query:` (doc string)
- `When I send a GraphQL query with variables:` (doc string JSON `{query, variables}`)
- `Then the response should have no GraphQL errors`

### SOAP (soap.steps.ts)
- `When I send a SOAP request to "<path>" with action "<Action>" and envelope:` (doc string XML)
- `When I send a SOAP request to "<path>" with action "<Action>" using envelope file "<file>"`
- `Then the response should have no SOAP fault`

### Validation (validation.steps.ts)
- `Then the response status code should be <int>`
- `Then the response status code should be one of "<200, 201>"`
- `Then the response attribute "<path>" should equal "<value>"`
- `Then the response attribute "<path>" should exist / should not exist`
- `Then the response attribute "<path>" should contain "<value>"`
- `Then the response attribute "<path>" should have length <int>`
- `Then the response attribute "<path>" should be of type "<string|number|boolean|object|array>"`
- `Then the response header "<name>" should contain "<value>"`
- `Then the response time should be under <int> ms`
- `Then the response should match the JSON schema "<file>"`
- `Then the response should contain the attributes:` (table `| path | expected |`)

### Data chaining (data.steps.ts)
- `Then I store the response attribute "<path>" as "<key>"`
- `Then I store the response attributes:` (table `| path | key |`)
- `Given I store the value "<value>" as "<key>"`
- `Then the response attribute "<path>" should equal the stored value "<key>"`
- `Then the stored value "<a>" should equal the stored value "<b>"`

Anywhere a string appears (paths, headers, bodies, queries, envelopes,
expected values) you can reference stored values as `{{key}}` and env
vars as `${ENV_VAR}`.

### Test data parameterization (testdata.steps.ts)
- `Given I load test data from JSON file "<file>"`
- `Given I load test data "<TC_id>" from JSON file "<file>"`
- `Given I load test data row "<TC_id>" from Excel file "<file>"`
- `Given I load test data row "<TC_id>" from Excel file "<file>" sheet "<sheet>"`
- Data-driven expected status: `Then the response status code should be "{{expectedStatus}}"`

Loaded keys/columns become `{{placeholders}}` for every other step.
Data files live in `test-data/data/`; loader logic in `src/core/TestDataLoader.ts`.
