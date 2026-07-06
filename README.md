# API Automation Framework (Playwright + TypeScript + Gherkin + Agent)

Agent-driven API test automation for REST (EIP, DBAAS), GraphQL
(backend system A) and SOAP (IFLY) with cross-system (hybrid) chaining,
generic reusable steps, and a GitHub Actions pipeline.

## How QA uses it
1. Open this repo in VS Code with the Claude agent.
2. Provide test cases (Gherkin preferred) + API details (URL, method,
   headers, payload, expected status/response) or a collection
   (Postman/OpenAPI/WSDL).
3. The agent (guided by `.claude/skills/api-test-automation/`) reuses the
   generic steps to build feature files, runs them locally, pushes a
   branch, runs the pipeline and reports pass/fail in chat.

## Quick start (zero setup demo)
```bash
npm ci
npm run demo                # starts bundled mock API + runs all @example scenarios
open reports/cucumber-report.html
```

## Against real systems
```bash
cp .env.example .env        # fill in base URLs + tokens
npm run typecheck
npx cucumber-js --tags @smoke
npm run report:summary
```

## Data parameterization
Test data lives in `test-data/data/` as Excel (`.xlsx`) or JSON, keyed by
`testCaseId`. Load it in Gherkin and reference values as `{{key}}`:
```gherkin
Given I load test data row "TC_XL_001" from Excel file "demo-data.xlsx" sheet "Customers"
And I set the request body:
  """
  { "name": "{{customerName}}", "type": "{{customerType}}" }
  """
Then the response status code should be "{{expectedStatus}}"
```

## Layout
```
.claude/skills/api-test-automation/   Agent skill + references (reuse rules, protocols, pipeline)
src/clients/          BaseApiClient (all HTTP) + Rest/GraphQL/Soap clients
src/validation/       ResponseValidator — ALL generic assertions
src/core/DataStore.ts Map-based store for hybrid chaining ({{key}} interpolation)
src/config/           systems.json loader + auth builder
features/step_definitions/  Generic steps: api, validation, data, graphql, soap
features/support/     Cucumber World + hooks (failure attachments)
features/examples/    REST / GraphQL / SOAP / hybrid sample features
test-data/            systems.json, payloads/, schemas/, data/ (Excel & JSON test data)
src/core/TestDataLoader.ts  Excel/JSON parameterization -> DataStore {{keys}}
scripts/demo-mock-server.js Bundled demo API (REST+GraphQL+SOAP+EIP/DBAAS)
scripts/report-summary.js  Pass/fail table from cucumber JSON (also CI summary)
.github/workflows/api-tests.yml  Branch pipeline (typecheck → tests → report artifact)
```

## Adding a new system (no code needed)
1. Add an entry to `test-data/systems.json` (`type`: rest|graphql|soap,
   `baseUrlEnv`, auth env vars).
2. Add the env vars to `.env.example`, GitHub secrets, and the workflow
   `env:` block.

## Reporting
Cucumber's built-in formatters produce `reports/cucumber-report.html`
(human) and `.json` (machine). `npm run report:summary` prints a
pass/fail table and feeds the GitHub Actions job summary; the full HTML
report is uploaded as the `cucumber-reports` artifact on every run.
