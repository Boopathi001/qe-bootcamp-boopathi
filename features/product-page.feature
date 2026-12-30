@DMBK-EP-002
Feature: Product Page
  Automated from SpurQuality project DemoBlaze-06-BK, epic DMBK-EP-002.
  Scenarios tagged @known-gap check a PRD requirement the live site does not meet yet.

  @DMBK-ST-006 @DMBK-TC-031
  Scenario: DMBK-TC-031 Verify the product page shows image, name, price, description and Add to cart
    When I open the home page
    And I select the name of "Samsung galaxy s6"
    Then the product page for "Samsung galaxy s6" is shown
    And the product page shows a large product image
    And the product page shows the name "Samsung galaxy s6"
    And the product page shows the price "$360" with the note "*includes tax"
    And the product page shows a "Product description" section with the product's description
    And the product page shows an "Add to cart" button

  @DMBK-ST-006 @DMBK-TC-032
  Scenario: DMBK-TC-032 Verify every product page shows the catalogue price
    Then every product page shows its catalogue price in US dollars with "*includes tax"

  @DMBK-ST-006 @DMBK-TC-033
  Scenario: DMBK-TC-033 Verify a product page opened directly from its address shows the same product
    When I open the product page for "MacBook Pro"
    And I note the page address as "copied address"
    And I open the noted address "copied address" in a new browser window
    Then the product page for "MacBook Pro" is shown with its name, price and description

  @DMBK-ST-006 @DMBK-TC-034
  Scenario: DMBK-TC-034 Verify each product has its own distinct web address
    When I open the product page for "Samsung galaxy s6"
    And I note the page address as "address 1"
    And I open the product page for "Nexus 6"
    And I note the page address as "address 2"
    Then the noted addresses "address 1" and "address 2" are different
    When I open the noted address "address 1"
    Then the product page for "Samsung galaxy s6" is shown

  @DMBK-ST-006 @DMBK-TC-035 @performance @serial
  Scenario: DMBK-TC-035 Verify the product page main content appears within 2 seconds
    Given the browser cache is empty
    When I time opening the product page for "Apple monitor 24" until its name, price and Add to cart are visible
    Then the main content was visible within 2 seconds

  @DMBK-ST-007 @DMBK-TC-036 @known-gap
  Scenario: DMBK-TC-036 Verify an unknown product address shows the not available message
    When I open product ID "99999"
    Then the page shows "Sorry, this product is not available"

  @DMBK-ST-007 @DMBK-TC-037 @known-gap
  Scenario: DMBK-TC-037 Verify the not available page shows no price and no Add to cart button
    When I open product ID "99999"
    Then the page shows "Sorry, this product is not available"
    And no price is shown
    And no Add to cart button is shown

  @DMBK-ST-007 @DMBK-TC-038 @known-gap
  Scenario: DMBK-TC-038 Verify the link on the not available page opens the home page
    When I open product ID "99999"
    Then the page shows "Sorry, this product is not available"
    When I select the link back to the store
    Then the home page is shown with the product grid

  @DMBK-ST-007 @DMBK-TC-039 @known-gap
  Scenario Outline: DMBK-TC-039 Verify mistyped product addresses show the not available message (<productId>)
    When I open product ID "<productId>"
    Then the page shows "Sorry, this product is not available"
    And no price is shown
    And no Add to cart button is shown
    And no error page is shown

    Examples:
      | productId |
      | abc       |
      | -1        |
      | 0         |
      |           |
      | 1.5       |
      | 1%27      |
