# API + Web UI Automation Framework (Playwright + TypeScript + Gherkin + Agent)

Agent-driven test automation for REST (SYSTEM_A, SYSTEM_B), GraphQL (backend
system A), SOAP (SYSTEM_C) **and Web UI** (page object model) with
cross-system (hybrid) chaining — including UI↔API validation — generic
reusable steps, and a GitHub Actions pipeline.

## How QA uses it
1. Open this repo in VS Code with the Claude agent.
2. Provide test cases — manual/plain-English or Gherkin — plus API
   details (URL, method, headers, payload, expected status/response),
   a collection (Postman/OpenAPI/WSDL), or a web app URL + UI flow.
3. The agent (guided by `.claude/skills/api-test-automation/`) reuses
   the generic steps and page objects to build feature files, runs them
   locally, shares results, then pushes a branch, runs the pipeline and
   reports pass/fail in chat. New step definitions are created ONLY
   when nothing existing fits.

## Quick start (zero setup demo)
```bash
npm ci
npm run demo                     # bundled mock API + API example scenarios
npx playwright install chromium  # once, for UI runs
npm run demo:ui                  # demo web app login + UI-to-API hybrid examples
npm run demo:all                 # everything
open reports/cucumber-report.html
```

## Against real systems
```bash
cp .env.example .env        # fill in base URLs + tokens (+ WEBAPP_BASE_URL for UI)
npm run typecheck
npx cucumber-js --tags @smoke
npm run report:summary
```

## Data parameterization
Test data lives in `test-data/data/` as Excel (`.xlsx`) or JSON, keyed by
`testCaseId`. Load it in Gherkin and reference values as `{{key}}` —
works in API steps and UI steps alike (e.g. login credentials):
```gherkin
Given I load test data row "TC_XL_001" from Excel file "demo-data.xlsx" sheet "Customers"
And I set the request body:
  """
  { "name": "{{customerName}}", "type": "{{customerType}}" }
  """
Then the response status code should be "{{expectedStatus}}"
```

## Web UI automation (page object model)
Selectors live only in page objects; features use logical names:
```gherkin
Given I open the "WEBAPP" web application
When I navigate to the "Login" page
And I fill the "username" field with "{{webUsername}}"
And I click the "signInButton" element
Then the "welcomeMessage" element should contain text "Welcome back"
```
New screen = one page object in `src/pages/` + one line in
`src/pages/registry.ts`. UI values chain into API steps (and back)
through the shared DataStore — see
`features/examples/web_ui_example.feature` for a UI→API hybrid.

## Layout
```
.claude/skills/api-test-automation/   Agent skill + references (reuse rules, protocols, web-ui, pipeline)
src/clients/          BaseApiClient (all HTTP) + Rest/GraphQL/Soap clients
src/ui/               BrowserManager (lifecycle) + UIActions (ALL generic UI actions)
src/pages/            Page objects: BasePage + registry (selectors live ONLY here)
src/validation/       ResponseValidator (API) + UIValidator (UI) — ALL generic assertions
src/core/DataStore.ts Map-based store for hybrid chaining ({{key}} interpolation)
src/config/           systems.json loader + auth builder
features/step_definitions/  Generic steps: api, validation, data, graphql, soap, ui, ui.validation
features/support/     Cucumber World + hooks (failure attachments + screenshots)
features/examples/    REST / GraphQL / SOAP / hybrid / web UI sample features
test-data/            systems.json, payloads/, schemas/, data/ (Excel & JSON test data)
src/core/TestDataLoader.ts  Excel/JSON parameterization -> DataStore {{keys}}
scripts/demo-mock-server.js Bundled demo API + demo web app (/app)
scripts/report-summary.js  Pass/fail table from cucumber JSON (also CI summary)
.github/workflows/api-tests.yml  Branch pipeline (typecheck → tests → report artifact)
```

## Adding a new system (no code needed)
1. Add an entry to `test-data/systems.json` (`type`: rest|graphql|soap|web,
   `baseUrlEnv`, auth env vars).
2. Add the env vars to `.env.example`, GitHub secrets, and the workflow
   `env:` block.

## Reporting
Cucumber's built-in formatters produce `reports/cucumber-report.html`
(human) and `.json` (machine). Failing UI scenarios attach a full-page
screenshot automatically. `npm run report:summary` prints a pass/fail
table and feeds the GitHub Actions job summary; the full HTML report is
uploaded as the `cucumber-reports` artifact on every run.
