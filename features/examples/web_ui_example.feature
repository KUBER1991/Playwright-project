@ui @example
Feature: Web UI example - login and UI-to-API hybrid validation
  Drive the bundled demo web app with the generic page-object steps,
  then cross-validate a value shown in the UI against the REST API
  using the shared DataStore. Credentials come from test data - never
  hard-coded in features.

  Background:
    Given I load test data "webLogin" from JSON file "demo-data.json"

  Scenario: Successful login shows the dashboard
    Given I open the "WEBAPP" web application
    When I navigate to the "Login" page
    And I fill the "username" field with "{{webUsername}}"
    And I fill the "password" field with "{{webPassword}}"
    And I click the "signInButton" element
    Given I am on the "Home" page
    Then the "welcomeMessage" element should be visible
    And the "welcomeMessage" element should contain text "Welcome back"
    And the page title should contain "Demo Web App"
    And the current URL should contain "/app"

  Scenario: Invalid password shows an error message
    Given I open the "WEBAPP" web application
    When I navigate to the "Login" page
    And I fill the "username" field with "{{webUsername}}"
    And I fill the "password" field with "{{webInvalidPassword}}"
    And I click the "signInButton" element
    Then the "errorMessage" element should be visible
    And the "errorMessage" element should have text "Invalid credentials"

  Scenario: Account name shown in the UI matches the API record
    Given I open the "WEBAPP" web application
    When I navigate to the "Login" page
    And I fill the "username" field with "{{webUsername}}"
    And I fill the "password" field with "{{webPassword}}"
    And I click the "signInButton" element
    Given I am on the "Home" page
    When I wait for the "accountName" element to be visible
    And I store the text of the "accountName" element as "uiAccountName"
    Given I am working with the "DEMO" system
    When I send a "GET" request to "/users/1"
    Then the response status code should be 200
    And the response attribute "name" should equal the stored value "uiAccountName"
