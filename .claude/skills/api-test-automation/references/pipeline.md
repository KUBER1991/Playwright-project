# Git & GitHub Pipeline Workflow

The pipeline is `.github/workflows/api-tests.yml`. It runs on every push
to a non-main branch and on PRs: install → typecheck → cucumber →
pass/fail job summary → upload `cucumber-reports` artifact (HTML + JSON).

## Agent workflow after implementing tests

```bash
# 1. Verify locally first — never push red
npm run typecheck
npx cucumber-js --tags @yourNewTag
npm run report:summary

# 2. Branch + commit (conventional message, reference the ticket)
git checkout -b feature/EIP-1234-customer-api-tests
git add features/ test-data/ src/ 
git commit -m "test(eip): automate customer creation API cases (EIP-1234)"

# 3. Push and trigger the pipeline (push event triggers it automatically)
git push -u origin feature/EIP-1234-customer-api-tests

# 4. Watch the run (requires gh CLI authenticated)
gh run list --branch feature/EIP-1234-customer-api-tests --limit 1
gh run watch <run-id> --exit-status

# 5. On failure, pull the logs / artifact
gh run view <run-id> --log-failed
gh run download <run-id> -n cucumber-reports -D ./ci-reports

# 6. Optional targeted re-run with a tag expression
gh workflow run api-tests.yml --ref feature/EIP-1234-... -f tags=@EIP-1234
```

## Reporting back in chat (required format)
1. Pass/fail table (from `npm run report:summary` or the CI job summary)
2. Failures: `feature > scenario > step` + first error line each
3. GitHub Actions run URL + note that the HTML report is in the
   `cucumber-reports` artifact
4. What was reused vs newly created

## Secrets
Base URLs/tokens come from GitHub repo secrets mapped in the workflow
`env:` block. Adding a new system = add the secret in GitHub + one line
in the workflow. NEVER commit tokens; NEVER echo secret values in logs.
