# GraphQL APIs (backend system A, and any GraphQL system)

Client: `GraphQLClient`. Selected when the system's `type` is `graphql`.
It POSTs `{query, variables}` to the system's `graphqlPath` (default `/graphql`).

## Inline query
```gherkin
Given I am working with the "BACKEND_A" system
When I send a GraphQL query:
  """
  query { user(id: "{{userId}}") { id name email } }
  """
Then the response status code should be 200
And the response should have no GraphQL errors
And the response attribute "data.user.name" should equal "Jane"
```

## Query with variables (preferred for dynamic data)
```gherkin
When I send a GraphQL query with variables:
  """
  {
    "query": "query GetUser($id: ID!) { user(id: $id) { id name } }",
    "variables": { "id": "{{userId}}" }
  }
  """
```

## Notes
- GraphQL servers often return HTTP 200 even on errors — ALWAYS pair the
  status check with `the response should have no GraphQL errors`.
- Attribute paths start at `data.` (e.g. `data.user.id`).
- Mutations use the same steps; store returned ids for chaining:
  `Then I store the response attribute "data.createUser.id" as "userId"`.
