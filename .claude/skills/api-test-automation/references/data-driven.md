# Data Parameterization (Excel & JSON)

All test data MUST be externalized — never hard-code values in feature
files or step defs. Data files live in `test-data/data/` and are loaded
into the scenario's DataStore, so every generic step consumes them via
`{{key}}` placeholders (paths, headers, bodies, GraphQL queries, SOAP
envelopes, expected values).

## Steps

JSON:
- `Given I load test data from JSON file "file.json"` — whole flat object
- `Given I load test data "TC_001" from JSON file "file.json"` — one record
  (file may be `{ "TC_001": {...} }` or an array of records with a `testCaseId` field)

Excel (.xlsx):
- `Given I load test data row "TC_001" from Excel file "file.xlsx"` — first sheet
- `Given I load test data row "TC_001" from Excel file "file.xlsx" sheet "Customers"`

Excel convention: row 1 = column headers (these become the `{{keys}}`);
every sheet has a `testCaseId` column identifying the row.

## Example
```gherkin
Scenario Outline: Excel-driven customer creation
  Given I am working with the "SYSTEM_A" system
  And I load test data row "<testCaseId>" from Excel file "customers.xlsx" sheet "Customers"
  And I set the request body:
    """
    { "name": "{{customerName}}", "type": "{{customerType}}" }
    """
  When I send a "POST" request to "/api/v1/customers"
  Then the response status code should be "{{expectedStatus}}"

  Examples:
    | testCaseId |
    | TC_XL_001  |
    | TC_XL_002  |
```
Pattern: `Scenario Outline` iterates the testCaseId; the Excel/JSON row
supplies everything else. Expected values can be data-driven too
(note the quoted status step for `{{expectedStatus}}`).

## Rules for the agent
1. When QA provides tabular data (Excel, CSV pasted, tables), put it in
   `test-data/data/*.xlsx` (use the `xlsx` lib to write it) or `.json`,
   with a `testCaseId` column/keys.
2. Reuse existing data files/sheets before creating new ones — check
   `test-data/data/` first and add rows/records to an existing file when
   the domain matches.
3. Loader logic lives ONLY in `src/core/TestDataLoader.ts`; extend it
   there if a new format is genuinely required.
4. Secrets never go in data files — use `${ENV_VAR}` interpolation.
