@rest @example
Feature: REST example (SYSTEM_A / SYSTEM_B style)
  Demonstrates the generic steps against a public demo API.
  Set DEMO_BASE_URL=https://jsonplaceholder.typicode.com to run.

  @smoke
  Scenario: Get a post and validate attributes
    Given I am working with the "DEMO" system
    When I send a "GET" request to "/posts/1"
    Then the response status code should be 200
    And the response attribute "id" should equal "1"
    And the response attribute "title" should exist
    And the response time should be under 5000 ms

  Scenario: Create a post and chain the id
    Given I am working with the "DEMO" system
    And I set request headers:
      | Content-Type | application/json |
    And I set the request body:
      """
      { "title": "hello", "body": "world", "userId": 7 }
      """
    When I send a "POST" request to "/posts"
    Then the response status code should be 201
    And I store the response attribute "id" as "newPostId"
    And the response attribute "userId" should equal "7"
