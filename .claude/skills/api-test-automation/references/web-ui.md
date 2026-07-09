# Web UI automation guide (Page Object Model)

## Architecture (mirror of the API side)
| Concern | API | Web UI |
|---|---|---|
| Transport | `src/clients/BaseApiClient.ts` | `src/ui/BrowserManager.ts` |
| Actions | client methods | `src/ui/UIActions.ts` (ALL generic actions) |
| Validation | `src/validation/ResponseValidator.ts` | `src/validation/UIValidator.ts` (auto-waiting expect) |
| Addressing | JSON paths | page objects: `src/pages/*.ts` + `registry.ts` |
| Config | systems.json (rest/graphql/soap) | systems.json (`"type": "web"`) + BROWSER/HEADLESS/UI_TIMEOUT_MS |

## Adding a new web app / page (usually the ONLY code needed)
1. System: add `{ "type": "web", "baseUrlEnv": "MYAPP_BASE_URL" }` to
   `test-data/systems.json`; add the env var to `.env.example` + workflow.
2. Page object: create `src/pages/MyPage.ts` extending `BasePage` with
   `name`, `path`, and an `elements` map (logical name -> selector).
3. Register it in `src/pages/registry.ts`.
4. Write the feature using ONLY the generic UI steps below.

## Generic UI step catalog (ui.steps.ts / ui.validation.steps.ts)
Actions:
- `Given I open the "<SYSTEM>" web application`
- `When I navigate to the "<Page>" page` (goto page.path + set context)
- `Given I am on the "<Page>" page` (set context only, no navigation)
- `When I click the "<element>" element` / `I double-click ...`
- `When I fill the "<element>" field with "<value>"`
- `When I select the option "<value>" in the "<element>" dropdown`
- `When I check the "<element>" checkbox` / `I uncheck ...`
- `When I hover over the "<element>" element`
- `When I press the "<Key>" key`
- `When I wait for the "<element>" element to be visible` / `... to disappear`
- `When I take a screenshot named "<name>"`
Validations (all auto-wait):
- `Then the "<element>" element should be visible / should not be visible`
- `Then the "<element>" element should be enabled / disabled`
- `Then the "<element>" checkbox should be checked`
- `Then the "<element>" element should have text "<text>"` / `should contain text "<text>"`
- `Then the "<element>" field should have value "<value>"`
- `Then there should be <n> "<element>" elements`
- `Then the page title should contain "<text>"`
- `Then the current URL should contain "<text>"`
UI <-> API chaining (hybrid):
- `Then I store the text of the "<element>" element as "<key>"`
- `Then I store the value of the "<element>" field as "<key>"`
- Stored keys work in API steps as `{{key}}` and vice versa — UI values
  can be validated via API and API values via UI in one scenario.

## Rules
- Element names in features MUST exist in the current page object;
  the error message lists known elements when they don't.
- All values support `{{key}}` / `${ENV_VAR}` interpolation — UI
  credentials come from test-data files, never hard-coded.
- Failure screenshots attach automatically (hooks.ts); explicit
  screenshots via the screenshot step land in `reports/screenshots/`.
- Tag UI scenarios `@ui` (+ `@smoke`/`@regression`); UI+API hybrids also get `@hybrid`.
- Local UI runs need browsers once: `npx playwright install chromium`.
  The bundled demo web app (login flow) runs via `npm run demo:ui`.
