@hybrid @example
Feature: Hybrid SYSTEM_A + SYSTEM_B validation
  Create a record through the SYSTEM_A REST API, then verify the replicated
  attributes through the SYSTEM_B REST API using the shared DataStore (Map).

  Scenario: Customer created in SYSTEM_A is consistent in SYSTEM_B
    Given I am working with the "SYSTEM_A" system
    And I set request headers:
      | Content-Type | application/json |
    And I set the request body:
      """
      { "name": "Jane Doe", "type": "PREMIUM" }
      """
    When I send a "POST" request to "/api/v1/customers"
    Then the response status code should be 201
    And I store the response attributes:
      | data.customerId | customerId   |
      | data.type       | customerType |

    Given I am working with the "SYSTEM_B" system
    When I send a "GET" request to "/db/customers/{{customerId}}"
    Then the response status code should be 200
    And the response attribute "record.customerId" should equal the stored value "customerId"
    And the response attribute "record.type" should equal the stored value "customerType"
