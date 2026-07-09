# Gherkin Style Guide (generation & review)

QA usually provides Gherkin. When they provide plain-English test cases
instead, generate Gherkin using ONLY the generic step catalog
(see reuse-checklist.md), show it to the user, and get a thumbs-up
before automating.

## Rules
- One behavior per scenario; Given = context, When = single action,
  Then = observable outcomes.
- Start every scenario with `Given I am working with the "<SYSTEM>" system`.
- Tags: protocol (`@rest` `@graphql` `@soap`), scope (`@smoke`
  `@regression`), `@hybrid` for cross-system, plus a unique
  scenario/ticket tag (e.g. `@SYSTEM_A-1234`) so it can be run in isolation:
  `npx cucumber-js --tags @SYSTEM_A-1234`.
- Use `Scenario Outline` + `Examples` for the same flow with varied data.
- Externalize payloads > ~10 lines to `test-data/payloads/`.
- Never put secrets in feature files; use `${ENV_VAR}` interpolation.

## Translation example
Plain test case:
> Verify that creating a customer with type PREMIUM in SYSTEM_A returns 201
> and the customer is retrievable from SYSTEM_B with the same type.

Generated Gherkin:
```gherkin
@rest @hybrid @regression @SYSTEM_A-1234
Scenario: PREMIUM customer created in SYSTEM_A is retrievable from SYSTEM_B
  Given I am working with the "SYSTEM_A" system
  And I set request headers:
    | Content-Type | application/json |
  And I set the request body:
    """
    { "name": "Jane Doe", "type": "PREMIUM" }
    """
  When I send a "POST" request to "/api/v1/customers"
  Then the response status code should be 201
  And I store the response attribute "data.customerId" as "customerId"
  Given I am working with the "SYSTEM_B" system
  When I send a "GET" request to "/db/customers/{{customerId}}"
  Then the response status code should be 200
  And the response attribute "record.type" should equal "PREMIUM"
```
