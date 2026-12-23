Feature: Product categories on the store home page
  As a shopper
  I want to see the product categories when I open the store
  So that I can browse products by category

  # Test data: testdata/categories.json, keyed by scenario name.

  Background:
    Given I launch the Demoblaze store

  @smoke
  Scenario: Home page displays the product categories
    Then the page title should be as expected
    And the categories section should be displayed
    And the expected product categories should be displayed in order
