@smoke @rest
Feature: TC_01 - Simple post lookup on the DEMO system
  Retrieve a post from the demo API and validate its attributes,
  headers and response time using only the generic reusable steps.

  Scenario: Get post 1 and validate its attributes
    Given I am working with the "DEMO" system
    When I send a "GET" request to "/posts/1"
    Then the response status code should be 200
    And the response attribute "id" should equal "1"
    And the response attribute "userId" should equal "1"
    And the response attribute "title" should exist
    And the response header "content-type" should contain "application/json"
    And the response time should be under 5000 ms
