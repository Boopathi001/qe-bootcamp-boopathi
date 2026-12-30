@DMBK-EP-001
Feature: Storefront and Browsing
  Automated from SpurQuality project DemoBlaze-06-BK, epic DMBK-EP-001.
  Each scenario is tagged with the SpurQuality test case ID it automates.

  @DMBK-ST-001 @DMBK-TC-001
  Scenario: DMBK-TC-001 Verify the home page browser tab title is STORE
    When I open the home page
    Then the browser tab title is "STORE"

  @DMBK-ST-001 @DMBK-TC-002
  Scenario: DMBK-TC-002 Verify the home page shows all main sections
    When I open the home page
    Then the top menu is shown
    And the promotional carousel is shown
    And the category menu is shown
    And the product grid is shown
    And the footer is shown

  @DMBK-ST-001 @DMBK-TC-003
  Scenario: DMBK-TC-003 Verify the top menu shows the guest menu items
    Given I am not logged in
    When I open the home page
    Then the top menu shows exactly "Home, Contact, About us, Cart, Log in, Sign up"
    And the logged-in menu items are not shown

  @DMBK-ST-001 @DMBK-TC-004
  Scenario: DMBK-TC-004 Verify the top menu shows Welcome and Log out when logged in
    Given a registered user exists
    When I open the home page
    And I log in as the registered user
    Then the top menu shows Welcome and Log out for the registered user
    And the Log in and Sign up menu items are not shown
    When I log out
    Then the Log in and Sign up menu items are shown
    And the logged-in menu items are not shown

  @DMBK-ST-001 @DMBK-TC-005
  Scenario: DMBK-TC-005 Verify the logo returns the shopper to the home page from any page
    When I open the product page for "Samsung galaxy s6"
    And I select the PRODUCT STORE logo
    Then the home page is shown with the product grid
    When I select Cart in the top menu
    Then the cart page is shown
    When I select the PRODUCT STORE logo
    Then the home page is shown with the product grid

  @DMBK-ST-001 @DMBK-TC-006
  Scenario: DMBK-TC-006 Verify the Home menu item returns the shopper to the home page
    When I open the product page for "MacBook Pro"
    And I select Home in the top menu
    Then the home page is shown with the product grid
    When I select Cart in the top menu
    Then the cart page is shown
    When I select Home in the top menu
    Then the home page is shown with the product grid

  @DMBK-ST-001 @DMBK-TC-007 @performance @serial
  Scenario: DMBK-TC-007 Verify the home page main content appears within 2 seconds
    Given the browser cache is empty
    When I time opening the home page until the product grid is visible
    Then the main content was visible within 2 seconds

  @DMBK-ST-002 @DMBK-TC-008
  Scenario: DMBK-TC-008 Verify the promotional carousel has three slides
    When I open the home page
    Then the carousel has 3 slide indicators
    And selecting the carousel next arrow repeatedly shows 3 different slides

  @DMBK-ST-002 @DMBK-TC-009
  Scenario: DMBK-TC-009 Verify the carousel moves to the next slide automatically
    When I open the home page
    Then slide 1 is shown and its indicator is active
    And the carousel moves to the next slide on its own within 10 seconds
    And the carousel moves to the next slide on its own within 10 seconds

  @DMBK-ST-002 @DMBK-TC-010
  Scenario: DMBK-TC-010 Verify the next arrow moves the carousel forward one slide
    When I open the home page
    And I note the active carousel slide
    And I select the carousel next arrow
    Then the carousel shows the following slide and its indicator is active

  @DMBK-ST-002 @DMBK-TC-011
  Scenario: DMBK-TC-011 Verify the previous arrow moves the carousel back one slide
    When I open the home page
    And I select the carousel next arrow
    Then slide 2 is shown and its indicator is active
    When I select the carousel previous arrow
    Then slide 1 is shown and its indicator is active

  @DMBK-ST-002 @DMBK-TC-012
  Scenario: DMBK-TC-012 Verify selecting a slide indicator shows that slide
    When I open the home page
    And I select carousel indicator 3
    Then slide 3 is shown and its indicator is active
    When I select carousel indicator 1
    Then slide 1 is shown and its indicator is active

  @DMBK-ST-002 @DMBK-TC-013 @accessibility
  Scenario: DMBK-TC-013 Verify the carousel can be operated with the keyboard
    When I open the home page
    And I press Tab until the carousel next arrow has focus
    Then the focused element shows a visible focus indicator
    When I note the active carousel slide
    And I press the "Enter" key
    Then the carousel shows the following slide and its indicator is active
    When I press Tab until the carousel previous arrow has focus
    And I note the active carousel slide
    And I press the "Enter" key
    Then the carousel shows the previous slide and its indicator is active
    When I press Tab until carousel indicator 3 has focus
    And I press the "Enter" key
    Then slide 3 is shown and its indicator is active

  @DMBK-ST-003 @DMBK-TC-014
  Scenario: DMBK-TC-014 Verify the CATEGORIES menu lists Phones, Laptops and Monitors in order
    When I open the home page
    Then the category menu heading is "CATEGORIES"
    And the category links are exactly "Phones, Laptops, Monitors" in that order

  @DMBK-ST-003 @DMBK-TC-015
  Scenario: DMBK-TC-015 Verify the Phones category shows only the 7 phones
    When I open the home page
    And I select the "Phones" category
    Then the product grid shows exactly "Samsung galaxy s6, Nokia lumia 1520, Nexus 6, Samsung galaxy s7, Iphone 6 32gb, Sony xperia z5, HTC One M9"
    And no "Laptops" or "Monitors" product is shown

  @DMBK-ST-003 @DMBK-TC-016
  Scenario: DMBK-TC-016 Verify the Laptops category shows only the 6 laptops
    When I open the home page
    And I select the "Laptops" category
    Then the product grid shows exactly "Sony vaio i5, Sony vaio i7, MacBook air, Dell i7 8gb, 2017 Dell 15.6 Inch, MacBook Pro"
    And no "Phones" or "Monitors" product is shown

  @DMBK-ST-003 @DMBK-TC-017
  Scenario: DMBK-TC-017 Verify the Monitors category shows only the 2 monitors
    When I open the home page
    And I select the "Monitors" category
    Then the product grid shows exactly "Apple monitor 24, ASUS Full HD"
    And no "Phones" or "Laptops" product is shown

  @DMBK-ST-003 @DMBK-TC-018
  Scenario: DMBK-TC-018 Verify selecting a category does not reload the page
    When I open the home page
    And I set a marker in the page
    And I select the "Laptops" category
    Then the product grid shows exactly the "Laptops" products
    And the marker is still set, so the page was not reloaded

  @DMBK-ST-003 @DMBK-TC-019
  Scenario: DMBK-TC-019 Verify Home shows all products again after filtering by category
    When I open the home page
    And I select the "Monitors" category
    Then the product grid shows exactly the "Monitors" products
    When I select Home in the top menu
    Then the product grid shows page 1 of all products

  @DMBK-ST-003 @DMBK-TC-020
  Scenario: DMBK-TC-020 Verify the logo shows all products again after filtering by category
    When I open the home page
    And I select the "Phones" category
    Then the product grid shows exactly the "Phones" products
    When I select the PRODUCT STORE logo
    Then the product grid shows page 1 of all products

  @DMBK-ST-003 @DMBK-TC-021
  Scenario: DMBK-TC-021 Verify switching between categories always shows the right products
    When I open the home page
    And I select the "Phones" category
    Then the product grid shows exactly the "Phones" products
    When I select the "Laptops" category
    Then the product grid shows exactly the "Laptops" products
    When I select the "Monitors" category
    Then the product grid shows exactly the "Monitors" products
    When I select the "Phones" category
    Then the product grid shows exactly the "Phones" products

  @DMBK-ST-003 @DMBK-TC-022
  Scenario: DMBK-TC-022 Verify selecting the same category twice in a row keeps the same results
    When I open the home page
    And I select the "Laptops" category
    Then the product grid shows exactly the "Laptops" products
    When I quickly select the "Laptops" category twice
    Then the product grid shows exactly the "Laptops" products

  @DMBK-ST-004 @DMBK-TC-023
  Scenario: DMBK-TC-023 Verify each product card shows image, name, price and description
    When I open the home page
    Then every product card on page 1 and page 2 shows an image, a name, a price and a description

  @DMBK-ST-004 @DMBK-TC-024
  Scenario: DMBK-TC-024 Verify product prices are shown in US dollars with a dollar sign
    When I open the home page
    Then the product card prices are "Samsung galaxy s6 = $360; Nokia lumia 1520 = $820; Sony vaio i5 = $790; Apple monitor 24 = $400"
    And every product price on page 1 and page 2 starts with "$" and matches the catalogue

  @DMBK-ST-004 @DMBK-TC-025
  Scenario: DMBK-TC-025 Verify selecting a product image opens that product's page
    When I open the home page
    And I select the image of "Nokia lumia 1520"
    Then the product page for "Nokia lumia 1520" is shown

  @DMBK-ST-004 @DMBK-TC-026
  Scenario: DMBK-TC-026 Verify selecting a product name opens that product's page
    When I open the home page
    And I select the name of "Sony vaio i7"
    Then the product page for "Sony vaio i7" is shown

  @DMBK-ST-004 @DMBK-TC-027
  Scenario: DMBK-TC-027 Verify each product description is 1 to 3 sentences and matches its product
    When I open the home page
    Then every product description on page 1 and page 2 has 1 to 3 sentences
    And every product description on page 1 and page 2 describes its product

  @DMBK-ST-005 @DMBK-TC-028
  Scenario: DMBK-TC-028 Verify page 1 of the home page shows 9 products with Next only
    When I open the home page
    Then the product grid shows 9 products
    And the Next paging control is shown
    And the Previous paging control is not shown

  @DMBK-ST-005 @DMBK-TC-029
  Scenario: DMBK-TC-029 Verify page 2 shows the remaining 6 products with Previous only
    When I open the home page
    And I note the products on the page
    And I select Next
    Then the product grid shows 6 products, none of them from the noted page
    And the Previous paging control is shown
    And the Next paging control is not shown
    When I select Previous
    Then the product grid shows the noted products again
    And the Next paging control is shown
    And the Previous paging control is not shown

  @DMBK-ST-005 @DMBK-TC-030
  Scenario: DMBK-TC-030 Verify no paging controls are shown for categories that fit on one page
    When I open the home page
    And I select the "Phones" category
    Then the product grid shows 7 products
    And neither Next nor Previous is shown
    When I select the "Laptops" category
    Then the product grid shows 6 products
    And neither Next nor Previous is shown
    When I select the "Monitors" category
    Then the product grid shows 2 products
    And neither Next nor Previous is shown
