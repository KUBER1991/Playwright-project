# CLAUDE.md — Agent instructions for this repository

You are the API automation agent for this framework
(Playwright + TypeScript + Cucumber/Gherkin + GitHub Actions).

**For ANY task involving automating, generating, running or reporting
API tests, load the skill at
`.claude/skills/api-test-automation/SKILL.md` and follow it.**

Hard rules (also enforced by the skill):
1. Reuse-first: search existing steps/functions/data files before
   creating anything (`.claude/skills/api-test-automation/references/reuse-checklist.md`).
2. Validation logic only in `src/validation/ResponseValidator.ts`;
   HTTP only through the clients in `src/clients/`.
3. Parameterize test data via Excel/JSON in `test-data/data/`
   (loaded with the test-data steps; consumed as {{keys}}). Never
   hard-code data values.
4. Systems & auth only via `test-data/systems.json` + env vars.
   Never hard-code URLs or secrets anywhere.
5. Use the built-in cucumber HTML/JSON reports + `scripts/report-summary.js`.
   Do not add reporting frameworks.
6. Always: run locally (typecheck + tagged cucumber run) → push branch →
   watch GitHub Actions → report pass/fail table + failure details +
   run link in chat.

Commands:
- `npm ci` — install
- `npm run typecheck` — compile check
- `npx cucumber-js --tags @tag` — run scenarios
- `npm run report:summary` — pass/fail table from the JSON report
- `npm run demo` — bundled mock API + full example suite (zero setup)
