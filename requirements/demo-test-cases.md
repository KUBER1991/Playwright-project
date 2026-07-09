# Requirement: Two demo test cases (simple + hybrid) for the branch pipeline

Automate the two test cases below in this framework and run them through the
GitHub Actions pipeline on a feature branch. Follow `CLAUDE.md` and the skill at
`.claude/skills/api-test-automation/SKILL.md` — reuse the existing generic steps
(see "Steps to reuse"); do NOT write new step definitions or validation code.

---

## Demo API details (public, no auth)

Base URL for all systems in this requirement: `https://jsonplaceholder.typicode.com`

| Endpoint | Method | Response |
|---|---|---|
| `/posts/1` | GET | 200 — `{ "userId": 1, "id": 1, "title": "sunt aut facere...", "body": "..." }` |
| `/posts` | POST | 201 — echoes the JSON body you send + `"id": 101` |
| `/users/1` | GET | 200 — `{ "id": 1, "name": "Leanne Graham", "username": "Bret", "email": "Sincere@april.biz", ... }` |

Systems: use the existing `DEMO` system for TC_01. For TC_02 use `EIP` and
`DBAAS` (both already defined in `test-data/systems.json`, bearer auth headers are
simply omitted when the token env vars are empty).

---

## TC_01 — Simple REST test (tags: `@smoke @rest`)

File: `features/demo/simple_post_lookup.feature`

Steps:
1. Work with the `DEMO` system.
2. Send `GET /posts/1`.

Validations:
- status code is `200`
- attribute `id` equals `1`
- attribute `userId` equals `1`
- attribute `title` exists
- header `content-type` contains `application/json`
- response time under `5000` ms

## TC_02 — Hybrid cross-system test with attribute comparison (tags: `@smoke @hybrid`)

File: `features/demo/hybrid_post_user.feature`

Steps:
1. Work with the `EIP` system.
2. Set header `Content-Type: application/json`.
3. Send `POST /posts` with body: `{ "title": "hybrid demo", "userId": 1 }`.
4. Validate status `201` and attribute `id` equals `101`.
5. Store response attribute `userId` as `createdUserId`.
6. Switch to the `DBAAS` system.
7. Send `GET /users/{{createdUserId}}`.
8. Validate status `200`.
9. **Compare attribute values across systems:** response attribute `id` should
   equal the stored value `createdUserId`, and attribute `name` should equal
   `"Leanne Graham"`.

---

## Steps to reuse (already implemented — do not duplicate)

```gherkin
Given I am working with the "<SYSTEM>" system
Given I set request headers:
Given I set the request body:
When I send a "<METHOD>" request to "<PATH>"
Then the response status code should be <int>
Then the response attribute "<path>" should equal "<value>"
Then the response attribute "<path>" should exist
Then the response header "<name>" should contain "<value>"
Then the response time should be under <int> ms
Then I store the response attribute "<path>" as "<key>"
Then the response attribute "<path>" should equal the stored value "<key>"
```

---

## Pipeline requirements

1. Create branch `feature/demo-smoke-tests` (any push to a non-main branch triggers
   `.github/workflows/api-tests.yml`).
2. The workflow's default tag expression `not @example or @smoke` will pick these
   scenarios up automatically via the `@smoke` tag.
3. In the workflow `env:` block, point the systems used here at the demo API so no
   secrets are needed:
   `EIP_BASE_URL` and `DBAAS_BASE_URL` → fall back to
   `https://jsonplaceholder.typicode.com` when the secret is empty, e.g.
   `EIP_BASE_URL: ${{ secrets.EIP_BASE_URL || 'https://jsonplaceholder.typicode.com' }}`.
4. Local run before pushing: `npm ci`, `npm run typecheck`, then
   `EIP_BASE_URL=... DBAAS_BASE_URL=... DEMO_BASE_URL=... npx cucumber-js --tags @smoke`
   (set all three to the demo base URL; on Windows PowerShell use `$env:VAR=...`).
5. Push the branch, watch the Actions run, and report the pass/fail table
   (`npm run report:summary`) plus the run link.
