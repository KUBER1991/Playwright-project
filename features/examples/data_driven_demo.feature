@rest @example @datadriven
Feature: Data-driven demo (Excel + JSON parameterization)
  Test data is externalized in test-data/data/ (Excel & JSON) and fed
  into the generic steps via {{placeholders}} — no hard-coded values.

  Scenario: JSON-parameterized GET and validation
    Given I am working with the "DEMO" system
    And I load test data "TC_JSON_001" from JSON file "demo-data.json"
    When I send a "GET" request to "/posts/{{postId}}"
    Then the response status code should be 200
    And the response attribute "userId" should equal the stored value "expectedUserId"

  Scenario: JSON-parameterized POST body
    Given I am working with the "DEMO" system
    And I load test data "TC_JSON_001" from JSON file "demo-data.json"
    And I set request headers:
      | Content-Type | application/json |
    And I set the request body:
      """
      { "title": "{{newTitle}}", "body": "{{newBody}}", "userId": {{authorId}} }
      """
    When I send a "POST" request to "/posts"
    Then the response status code should be 201
    And the response attribute "title" should equal the stored value "newTitle"
    And the response attribute "userId" should equal the stored value "authorId"

  Scenario Outline: Excel-parameterized hybrid customer creation (SYSTEM_A -> SYSTEM_B)
    Given I am working with the "SYSTEM_A" system
    And I load test data row "<testCaseId>" from Excel file "demo-data.xlsx" sheet "Customers"
    And I set request headers:
      | Content-Type | application/json |
    And I set the request body:
      """
      { "name": "{{customerName}}", "type": "{{customerType}}" }
      """
    When I send a "POST" request to "/api/v1/customers"
    Then the response status code should be "{{expectedStatus}}"
    And the response attribute "data.type" should equal the stored value "customerType"
    And I store the response attribute "data.customerId" as "customerId"
    Given I am working with the "SYSTEM_B" system
    When I send a "GET" request to "/db/customers/{{customerId}}"
    Then the response status code should be 200
    And the response attribute "record.customerId" should equal the stored value "customerId"

    Examples:
      | testCaseId |
      | TC_XL_001  |
      | TC_XL_002  |
