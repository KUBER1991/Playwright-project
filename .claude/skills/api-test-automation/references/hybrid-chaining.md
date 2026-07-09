# Hybrid / Cross-System Test Cases

Hybrid = one scenario touching multiple systems (e.g. create via SYSTEM_A
REST, validate via SYSTEM_B REST; or SOAP SYSTEM_C booking checked in a
GraphQL backend). The framework supports this natively:

- `Given I am working with the "<SYSTEM>" system` switches the active
  client mid-scenario. Each system keeps its own Playwright request
  context, base URL and auth. Switching resets pending request state
  (headers/body) but NOT the DataStore.
- The **DataStore** (`src/core/DataStore.ts`) is a Map that lives for
  the whole scenario. Store anything: primitives, objects, arrays,
  whole response fragments.

## Patterns

Store one value:
```gherkin
Then I store the response attribute "data.customerId" as "customerId"
```

Store many values (table → Map):
```gherkin
Then I store the response attributes:
  | data.customerId | customerId   |
  | data.type       | customerType |
```

Use anywhere via `{{key}}` — paths, bodies, headers, GraphQL queries,
SOAP envelopes:
```gherkin
When I send a "GET" request to "/db/customers/{{customerId}}"
```

Cross-system value comparison:
```gherkin
Then the response attribute "record.type" should equal the stored value "customerType"
```

Compare two stored values (e.g. SYSTEM_A value vs SYSTEM_B value both stored):
```gherkin
Then the stored value "system_aStatus" should equal the stored value "system_bStatus"
```

## Storing objects
`I store the response attribute "data.customer" as "customerObj"` stores
the whole object; `{{customerObj}}` interpolates as JSON — useful to
replay a payload into another system. Comparing objects uses deep
(JSON) equality.

## Eventual consistency
If system B lags system A (replication), do not add sleeps in steps.
If needed, add a polling helper to BaseApiClient (e.g. `getUntil`) once,
generically — then a single step like
`When I send a "GET" request to "..." until attribute "x" equals "y"`.
Check whether it already exists before adding it.
