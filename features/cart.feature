@DMBK-EP-003
Feature: Shopping Cart
  Automated from SpurQuality project DemoBlaze-06-BK, epic DMBK-EP-003.
  Scenarios tagged @known-gap check a PRD requirement the live site does not meet yet.

  @DMBK-ST-008 @DMBK-TC-040 @known-gap
  Scenario: DMBK-TC-040 Verify a guest can add a product to the cart
    Given I am not logged in
    And the cart is empty
    When I open the product page for "Samsung galaxy s6"
    And I select Add to cart
    Then the message "Product added to cart." is shown
    And the product page for "Samsung galaxy s6" is shown
    When I open the cart page
    Then the cart lists "Samsung galaxy s6" 1 time priced "360"

  @DMBK-ST-008 @DMBK-TC-041 @known-gap
  Scenario: DMBK-TC-041 Verify adding the same product twice lists it twice in the cart
    Given the cart is empty
    When I open the product page for "Nokia lumia 1520"
    And I select Add to cart
    Then the message "Product added to cart." is shown
    When I select Add to cart
    Then the message "Product added to cart." has been shown 2 times
    When I open the cart page
    Then the cart lists "Nokia lumia 1520" 2 times
    And the cart total is 1640

  @DMBK-ST-008 @DMBK-TC-042 @known-gap
  Scenario: DMBK-TC-042 Verify a logged-in shopper can add a product to the cart
    Given the registered user is logged in
    And the cart is empty
    When I open the product page for "MacBook Pro"
    And I select Add to cart
    Then the message "Product added to cart." is shown
    And the product page for "MacBook Pro" is shown
    When I open the cart page
    Then the cart lists "MacBook Pro" 1 time priced "1100"

  @DMBK-ST-008 @DMBK-TC-043 @known-gap
  Scenario: DMBK-TC-043 Verify a failed Add to cart shows a friendly message and keeps the cart
    Given the cart contains "Samsung galaxy s6"
    When I open the product page for "Apple monitor 24"
    And the browser goes offline
    And I select Add to cart
    Then a friendly message explains that the action failed and what to do next
    When the browser goes back online
    And I open the cart page
    Then the cart lists exactly "Samsung galaxy s6"

  @DMBK-ST-009 @DMBK-TC-044
  Scenario: DMBK-TC-044 Verify the Cart menu item opens the cart page
    When I open the home page
    And I select Cart in the top menu
    Then the cart page is shown

  @DMBK-ST-009 @DMBK-TC-045
  Scenario: DMBK-TC-045 Verify the cart lists picture, name, price and Delete for each item
    Given the cart contains "Samsung galaxy s6, MacBook Pro"
    When I open the cart page
    Then the cart has 2 rows
    And the cart row for "Samsung galaxy s6" shows a picture, the name, the price "360" and a Delete option
    And the cart row for "MacBook Pro" shows a picture, the name, the price "1100" and a Delete option

  @DMBK-ST-009 @DMBK-TC-046
  Scenario: DMBK-TC-046 Verify the cart total is the sum of all item prices
    Given the cart contains "Samsung galaxy s6, MacBook Pro"
    When I open the cart page
    Then the cart total is shown as "$1460"

  @DMBK-ST-009 @DMBK-TC-047
  Scenario: DMBK-TC-047 Verify the cart total counts a product added twice
    Given the cart contains "Samsung galaxy s6, Samsung galaxy s6, Apple monitor 24"
    When I open the cart page
    Then the cart has 3 rows
    And the cart total is 1120

  @DMBK-ST-009 @DMBK-TC-048
  Scenario: DMBK-TC-048 Verify the Total panel shows a Place Order button
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    Then the Total panel shows a Place Order button

  @DMBK-ST-009 @DMBK-TC-049 @known-gap
  Scenario: DMBK-TC-049 Verify an empty cart shows the empty message and a total of $0
    Given the cart is empty
    When I open the cart page
    Then the page shows "Your cart is empty"
    And the cart total is 0

  @DMBK-ST-010 @DMBK-TC-050
  Scenario: DMBK-TC-050 Verify Delete removes the selected item and keeps the others
    Given the cart contains "Samsung galaxy s6, MacBook Pro, Apple monitor 24"
    When I open the cart page
    Then the cart has 3 rows
    When I delete "MacBook Pro" from the cart
    Then the cart does not list "MacBook Pro"
    And the cart lists exactly "Samsung galaxy s6, Apple monitor 24"

  @DMBK-ST-010 @DMBK-TC-051
  Scenario: DMBK-TC-051 Verify the total updates straight away after Delete
    Given the cart contains "Samsung galaxy s6, MacBook Pro"
    When I open the cart page
    Then the cart total is 1460
    When I set a marker in the page
    And I delete "Samsung galaxy s6" from the cart
    Then the cart total is 1100
    And the marker is still set, so the page was not reloaded

  @DMBK-ST-010 @DMBK-TC-052
  Scenario: DMBK-TC-052 Verify deleting one of two identical items removes only that one
    Given the cart contains "Nokia lumia 1520, Nokia lumia 1520"
    When I open the cart page
    Then the cart lists "Nokia lumia 1520" 2 times
    When I delete "Nokia lumia 1520" from the cart
    Then the cart lists "Nokia lumia 1520" 1 time
    And the cart total is 820

  @DMBK-ST-010 @DMBK-TC-053
  Scenario: DMBK-TC-053 Verify deleting the last item shows the empty cart state
    Given the cart contains "Apple monitor 24"
    When I open the cart page
    Then the cart lists exactly "Apple monitor 24"
    And the cart total is 400
    When I delete "Apple monitor 24" from the cart
    Then the page shows "Your cart is empty"
    And the cart total is 0

  @DMBK-ST-010 @DMBK-TC-054
  Scenario: DMBK-TC-054 Verify a deleted item stays deleted after the cart page is reloaded
    Given the cart contains "Samsung galaxy s6, MacBook Pro"
    When I open the cart page
    And I delete "MacBook Pro" from the cart
    Then the cart lists exactly "Samsung galaxy s6"
    When I reload the page
    Then the cart lists exactly "Samsung galaxy s6"
    And the cart total is 360

  @DMBK-ST-011 @DMBK-TC-055
  Scenario: DMBK-TC-055 Verify a logged-in shopper's cart is kept after logging out and in again
    Given a registered user exists
    And the registered user's cart is empty
    When I open the home page
    And I log in as the registered user
    And I add "MacBook Pro" to the cart
    And I log out
    And I log in as the registered user
    And I open the cart page
    Then the cart lists "MacBook Pro" 1 time

  @DMBK-ST-011 @DMBK-TC-056
  Scenario: DMBK-TC-056 Verify a logged-in shopper's cart is available on another device
    Given a registered user exists
    And the registered user's cart is empty
    When I open the home page
    And I log in as the registered user
    And I add "Sony vaio i5" to the cart
    And I switch to a second browser
    And I open the home page
    And I log in as the registered user
    And I open the cart page
    Then the cart lists "Sony vaio i5" 1 time

  @DMBK-ST-011 @DMBK-TC-057
  Scenario: DMBK-TC-057 Verify the account's cart is not shown after logging out
    Given a registered user exists
    And the registered user's account cart contains "MacBook Pro"
    When I open the home page
    And I log in as the registered user
    And I open the cart page
    Then the cart lists "MacBook Pro" 1 time
    When I log out
    And I open the cart page
    Then the cart does not list "MacBook Pro"

  @DMBK-ST-011 @DMBK-TC-058
  Scenario: DMBK-TC-058 Verify two accounts keep separate carts
    Given a registered user exists
    And a second registered user exists
    When I open the home page
    And I log in as the registered user
    And I add "Nexus 6" to the cart
    And I log out
    And I log in as the second registered user
    And I open the cart page
    Then the cart does not list "Nexus 6"
    When I add "ASUS Full HD" to the cart
    And I log out
    And I log in as the registered user
    And I open the cart page
    Then the cart lists exactly "Nexus 6"

  @DMBK-ST-011 @DMBK-TC-059
  Scenario: DMBK-TC-059 Verify a guest's cart is kept after closing and reopening the browser
    Given I am not logged in
    And the cart is empty
    When I add "Samsung galaxy s7" to the cart
    And I close the browser completely and open it again
    And I open the cart page
    Then the cart lists "Samsung galaxy s7" 1 time

  # The store keeps no clock the test can move, so this checks how long the
  # browser keeps the guest's cart identifier, which decides whether the
  # cart can still be found 6 days 23 hours and 7 days later.
  @DMBK-ST-011 @DMBK-TC-060
  Scenario: DMBK-TC-060 Verify a guest's cart is still there after 7 days
    Given I am not logged in
    And the cart is empty
    When I add "HTC One M9" to the cart
    Then the browser keeps the guest's cart identifier for at least 7 days
    When I open the cart page
    Then the cart lists "HTC One M9" 1 time
