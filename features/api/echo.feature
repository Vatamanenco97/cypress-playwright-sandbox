@api
Feature: Postman Echo GET
  As an API client
  I want to call the Postman Echo service
  So that I can verify the API testing setup

  Scenario: GET request echoes query parameters
    Given the Postman Echo API is available
    When I send a GET request to "/get" with query parameter "foo" set to "bar"
    Then the response status should be 200
    And the response should echo query parameter "foo" with value "bar"
