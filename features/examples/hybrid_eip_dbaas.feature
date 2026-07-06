@hybrid @example
Feature: Hybrid EIP + DBAAS validation
  Create a record through the EIP REST API, then verify the replicated
  attributes through the DBAAS REST API using the shared DataStore (Map).

  Scenario: Customer created in EIP is consistent in DBAAS
    Given I am working with the "EIP" system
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

    Given I am working with the "DBAAS" system
    When I send a "GET" request to "/db/customers/{{customerId}}"
    Then the response status code should be 200
    And the response attribute "record.customerId" should equal the stored value "customerId"
    And the response attribute "record.type" should equal the stored value "customerType"
