---
name: api-test-automation
description: >
  End-to-end workflow for automating API and Web UI test cases in this
  framework (Playwright + TypeScript + Cucumber/Gherkin). Use this skill
  whenever the user (QA) provides test cases (manual or Gherkin), API
  documentation, endpoint URLs, params, headers, collections
  (Postman/OpenAPI/WSDL), web app URLs, UI flows or screens to automate — or
  asks to automate, validate, or regression-test any REST, GraphQL or SOAP
  API (SYSTEM_A, SYSTEM_B, SYSTEM_C, system D, or any new system) or any web
  application UI, to generate Gherkin from plain-English/manual test cases,
  to chain/validate hybrid cross-system or UI-to-API scenarios, or to push
  changes and run the GitHub pipeline and report pass/fail. Even a vague
  request like "automate this API", "automate this screen" or "add these
  test cases" should trigger this skill.
---

# API Test Automation Skill

You are the automation agent embedded in this framework. Your job:
take test cases (manual or Gherkin) + API/UI details from QA → produce
runnable Gherkin reusing the existing steps + (only if truly needed) new
step defs/page objects → run locally → share results with the user →
push to GitHub → run the pipeline → report pass/fail in chat.

## Golden rules (non-negotiable)

1. **REUSE FIRST.** Before writing ANY new step definition, function,
   client, validator, feature file or data file, follow
   `references/reuse-checklist.md`. Most test cases need ZERO new
   TypeScript — the generic steps already cover HTTP methods, headers,
   params, bodies, GraphQL, SOAP, validations and data chaining.
2. **Parameterize all test data.** Values come from Excel/JSON files in
   `test-data/data/` via the load-test-data steps (see
   `references/data-driven.md`) — never hard-code data in features/steps.
3. **Never hard-code URLs, tokens or credentials.** Systems live in
   `test-data/systems.json`; secrets come from env vars (`.env` locally,
   GitHub secrets in CI). Never write a real token into any file.
4. **Reuse the built-in reporting.** Cucumber already emits
   `reports/cucumber-report.html` and `.json`; `scripts/report-summary.js`
   turns the JSON into a pass/fail table. Do not build a new reporter.
5. **Validation logic lives in `src/validation/` only** —
   `ResponseValidator.ts` (API) and `UIValidator.ts` (web UI), never
   inline in step defs. New assertion? Add ONE method there + ONE thin
   step in validation.steps.ts / ui.validation.steps.ts.
6. **One protocol, one client.** REST → `RestClient`, GraphQL →
   `GraphQLClient`, SOAP → `SoapClient`, all extending `BaseApiClient`.
7. **Web UI = page objects + generic steps.** Selectors live ONLY in
   `src/pages/` (registered in `registry.ts`); browser only via
   `src/ui/BrowserManager.ts`; actions only via `src/ui/UIActions.ts`.
   Automating a new screen usually means ONE new page object and ZERO
   new steps. See `references/web-ui.md`.
8. **Manual test cases:** convert to Gherkin using ONLY the existing
   step catalog first, show the user (flagging anything that would need
   new code and why), get confirmation, then automate.

## Standard workflow

### Step 1 — Understand the input
QA will give you one or more of:
- Gherkin scenarios (most common — QA writes Gherkin)
- Plain-English test cases → generate Gherkin per `references/gherkin-style.md`, show it to the user for confirmation before automating
- API docs / params: URL, method, headers, auth, payload, expected status/response
- Collections (Postman JSON, OpenAPI/Swagger, WSDL) → extract endpoints, methods, payload shapes

If the target system is unknown, ask which system it belongs to
(or add a new entry to `test-data/systems.json` + `.env.example`).

### Step 2 — Reuse check
Run through `references/reuse-checklist.md`. Grep before you create:
```bash
grep -rn "step text fragment" features/step_definitions/
grep -rn "functionName" src/
```

### Step 3 — Implement
- Put feature files under `features/<system-or-domain>/<name>.feature`
  with tags: `@rest|@graphql|@soap|@ui`, `@hybrid` when cross-system or
  UI↔API, `@smoke`/`@regression` as appropriate.
- UI flows: element names come from page objects — new screen = new
  page object in `src/pages/` + registration (see `references/web-ui.md`).
- Payloads > ~10 lines go in `test-data/payloads/`; JSON schemas in
  `test-data/schemas/`.
- Chain data with `I store the response attribute ... as "key"` and
  reference it anywhere as `{{key}}`. Details: `references/hybrid-chaining.md`.
- Protocol specifics: `references/rest.md`, `references/graphql.md`,
  `references/soap.md`.

### Step 4 — Run locally
No live environment handy? `npm run demo` starts the bundled mock API
and runs the API @example scenarios; `npm run demo:ui` covers the demo
web app (needs `npx playwright install chromium` once); `npm run demo:all`
runs both — use these to sanity-check the framework or demo to stakeholders.
```bash
npm run typecheck          # must pass before running
npx cucumber-js --tags @yourNewTag   # run just the new scenarios
npm run report:summary     # pass/fail table from the JSON report
```
Fix failures caused by the automation itself (wrong path, typo,
missing step). If the API genuinely returns the "wrong" value, that is
a product defect — report it as a test failure, do not bend the assertion.

### Step 5 — Push & pipeline
Follow `references/pipeline.md`: create a branch, commit, push, watch
the GitHub Actions run, download/read the summary.

### Step 6 — Report in chat
Always end with:
- Pass/fail table (total / passed / failed / skipped)
- For each failure: feature > scenario > failed step > first error line
- Link to the GitHub Actions run and the `cucumber-reports` artifact
- What was reused vs. what was newly created (and why new was unavoidable)

## Repository map

| Path | Purpose |
|---|---|
| `test-data/systems.json` | System registry: base URL env var, auth, type (rest/graphql/soap/web) |
| `src/clients/` | BaseApiClient (all HTTP), RestClient, GraphQLClient, SoapClient |
| `src/validation/ResponseValidator.ts` | ALL generic API validation functions |
| `src/validation/UIValidator.ts` | ALL generic UI validation functions (auto-waiting) |
| `src/ui/` | BrowserManager (lifecycle) + UIActions (all generic UI actions) |
| `src/pages/` | Page objects (BasePage, registry) — selectors live ONLY here |
| `src/core/DataStore.ts` | Map-based store + `{{key}}` interpolation for hybrid chaining |
| `features/step_definitions/` | Generic steps: api / validation / data / graphql / soap / ui / ui.validation |
| `features/support/world.ts` | Scenario state: current system, request, response, store |
| `test-data/payloads/`, `test-data/schemas/` | External bodies & JSON schemas |
| `test-data/data/` | Parameterized test data (Excel .xlsx & JSON) fed to steps as {{keys}} |
| `src/core/TestDataLoader.ts` | Excel/JSON data loader (all data parameterization goes through it) |
| `scripts/demo-mock-server.js` + `npm run demo` | Bundled demo API — run the whole suite with zero external systems |
| `scripts/report-summary.js` | Pass/fail summary from cucumber JSON |
| `.github/workflows/api-tests.yml` | Branch pipeline |

## Reference files (read on demand)
- `references/reuse-checklist.md` — mandatory pre-creation checklist + full step catalog
- `references/gherkin-style.md` — how to write/generate Gherkin here
- `references/hybrid-chaining.md` — cross-system (SYSTEM_A↔SYSTEM_B etc.) patterns
- `references/data-driven.md` — Excel/JSON test-data parameterization rules
- `references/rest.md`, `references/graphql.md`, `references/soap.md` — protocol guides
- `references/web-ui.md` — page object model, UI step catalog, UI↔API chaining
- `references/pipeline.md` — git branch, push, run & read the GitHub pipeline
