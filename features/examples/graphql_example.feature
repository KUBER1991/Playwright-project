@graphql @example
Feature: GraphQL example (backend system A style)

  Scenario: Query a user and validate attributes
    Given I am working with the "BACKEND_A" system
    And I store the value "42" as "userId"
    When I send a GraphQL query:
      """
      query { user(id: "{{userId}}") { id name email } }
      """
    Then the response status code should be 200
    And the response should have no GraphQL errors
    And the response attribute "data.user.id" should equal the stored value "userId"
