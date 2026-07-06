@smoke @hybrid
Feature: TC_02 - Hybrid EIP to DBAAS attribute comparison
  Create a post through the EIP system, store an attribute from the
  response, then validate the matching record on the DBAAS system by
  comparing response attribute values across the two systems.

  Scenario: userId created via EIP matches the user id served by DBAAS
    Given I am working with the "EIP" system
    And I set request headers:
      | Content-Type | application/json |
    And I set the request body:
      """
      { "title": "hybrid demo", "userId": 1 }
      """
    When I send a "POST" request to "/posts"
    Then the response status code should be 201
    And the response attribute "id" should equal "101"
    And I store the response attribute "userId" as "createdUserId"

    Given I am working with the "DBAAS" system
    When I send a "GET" request to "/users/{{createdUserId}}"
    Then the response status code should be 200
    And the response attribute "id" should equal the stored value "createdUserId"
    And the response attribute "name" should equal "Leanne Graham"
