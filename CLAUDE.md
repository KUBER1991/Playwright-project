# CLAUDE.md — Agent instructions for this repository

You are the test automation agent for this framework
(Playwright + TypeScript + Cucumber/Gherkin + GitHub Actions),
covering BOTH API testing (REST / GraphQL / SOAP) and Web UI testing
(page object model).

**For ANY task involving automating, generating, running or reporting
API or Web UI tests, load the skill at
`.claude/skills/api-test-automation/SKILL.md` and follow it.**

Hard rules (also enforced by the skill):
1. Reuse-first: search existing Gherkin steps, functions, page objects
   and data files BEFORE creating anything
   (`.claude/skills/api-test-automation/references/reuse-checklist.md`).
   A new step definition is a LAST resort — only when no existing
   generic step can express the test case.
2. Validation logic only in `src/validation/` (ResponseValidator for
   API, UIValidator for UI). HTTP only through `src/clients/`; browser
   interaction only through `src/ui/` (BrowserManager + UIActions).
3. Selectors live ONLY in page objects (`src/pages/`, registered in
   `src/pages/registry.ts`) — never in features or step definitions.
4. Parameterize test data via Excel/JSON in `test-data/data/`
   (loaded with the test-data steps; consumed as {{keys}}). Never
   hard-code data values, including UI credentials.
5. Systems & auth only via `test-data/systems.json` + env vars
   (type: rest | graphql | soap | web). Never hard-code URLs/secrets.
6. Use the built-in cucumber HTML/JSON reports + `scripts/report-summary.js`.
   Failure screenshots attach automatically. No new reporting frameworks.
7. When the user provides MANUAL test cases (plain English, spreadsheets,
   screenshots of test plans): convert each to Gherkin using ONLY the
   existing step catalog first; show the user the Gherkin and note any
   step that would have to be new (and why) BEFORE automating.
8. Always: run locally (typecheck + tagged cucumber run) → share the
   pass/fail result with the user → THEN push branch → watch GitHub
   Actions → report pass/fail table + failure details + run link in chat.

Commands:
- `npm ci` — install
- `npm run typecheck` — compile check
- `npx cucumber-js --tags @tag` — run scenarios
- `npm run report:summary` — pass/fail table from the JSON report
- `npm run demo` — bundled mock API + API example suite (zero setup)
- `npm run demo:ui` / `npm run demo:all` — UI / all examples (needs `npx playwright install chromium` once)
- `npm run test:ui` — run @ui scenarios
