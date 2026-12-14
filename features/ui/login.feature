@ui
Feature: Login page
  As a visitor
  I want to sign in to the demo application
  So that I can access the secure area

  Scenario: Successful login with valid credentials
    Given I am on the login page
    When I log in with username "tomsmith" and password "SuperSecretPassword!"
    Then I should see a success message containing "You logged into a secure area!"
    And I should be on the secure area page
