@DMBK-EP-004
Feature: Checkout and Order Confirmation
  Automated from SpurQuality project DemoBlaze-06-BK, epic DMBK-EP-004.
  Scenarios tagged @known-gap check a PRD requirement the live site does not meet yet.
  Order form values: "next year", "current year", "last year", "current month",
  "last month", "<n> characters" and "(empty)" are worked out when the step runs.

  # ---------- DMBK-ST-012 Place an order ----------

  @DMBK-ST-012 @DMBK-TC-061
  Scenario: DMBK-TC-061 Verify Place Order opens the order form showing the order total
    Given the cart contains "Samsung galaxy s6, MacBook Pro"
    When I open the cart page
    Then the cart total is 1460
    When I select Place Order
    Then the order form opens showing the order total 1460

  @DMBK-ST-012 @DMBK-TC-062
  Scenario: DMBK-TC-062 Verify the order form shows every field with a visible label
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    Then the order form shows the fields "Name, Country, City, Credit card, Month, Year", each with a visible label
    And the order form shows the Purchase and Close buttons

  @DMBK-ST-012 @DMBK-TC-063
  Scenario: DMBK-TC-063 Verify an order is placed with all fields valid
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Country     | India            |
      | City        | Chennai          |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
    And I select Purchase
    Then the order is placed and the confirmation is shown

  @DMBK-ST-012 @DMBK-TC-064
  Scenario: DMBK-TC-064 Verify an order is placed with only the required fields filled in
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | 6                |
      | Year        | next year        |
    And I select Purchase
    Then the order is placed and the confirmation is shown

  @DMBK-ST-012 @DMBK-TC-065
  Scenario Outline: DMBK-TC-065 Verify Name accepts the minimum and maximum lengths (<name>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | <name>           |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
    And I select Purchase
    Then the order is placed and the confirmation is shown

    Examples:
      | name          |
      | Al            |
      | Ann           |
      | 59 characters |
      | 60 characters |

  @DMBK-ST-012 @DMBK-TC-066
  Scenario Outline: DMBK-TC-066 Verify Country and City accept up to 60 characters (<length>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Country     | <length>         |
      | City        | <length>         |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
    And I select Purchase
    Then the order is placed and the confirmation is shown

    Examples:
      | length        |
      | 60 characters |
      | 59 characters |

  @DMBK-ST-012 @DMBK-TC-067
  Scenario Outline: DMBK-TC-067 Verify the card number accepts 13 and 19 digits (<card>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan |
      | Credit card | <card>      |
      | Month       | 12          |
      | Year        | next year   |
    And I select Purchase
    Then the order is placed and the confirmation is shown

    Examples:
      | card                |
      | 4222222222222       |
      | 4111111111111111    |
      | 6011000000000000004 |

  @DMBK-ST-012 @DMBK-TC-068
  Scenario Outline: DMBK-TC-068 Verify Month accepts 1 and 12 (<month>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | <month>          |
      | Year        | next year        |
    And I select Purchase
    Then the order is placed and the confirmation is shown

    Examples:
      | month |
      | 1     |
      | 12    |

  @DMBK-ST-012 @DMBK-TC-069
  Scenario: DMBK-TC-069 Verify the current month and year are accepted as the expiry date
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | current month    |
      | Year        | current year     |
    And I select Purchase
    Then the order is placed and the confirmation is shown

  @DMBK-ST-012 @DMBK-TC-070
  Scenario: DMBK-TC-070 Verify Close returns to the cart with nothing changed
    Given the cart contains "Samsung galaxy s6, MacBook Pro"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name | Alex Morgan |
    And I select Close on the order form
    Then the order form is closed and the cart is shown
    And the cart lists exactly "Samsung galaxy s6, MacBook Pro"
    And the cart total is 1460
    And no order was placed

  @DMBK-ST-012 @DMBK-TC-071
  Scenario: DMBK-TC-071 Verify the order form can be reopened after Close
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I select Close on the order form
    Then the order form is closed and the cart is shown
    When I select Place Order
    Then the order form opens showing the order total 360
    When I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
    And I select Purchase
    Then the order is placed and the confirmation is shown

  @DMBK-ST-012 @DMBK-TC-072
  Scenario: DMBK-TC-072 Verify Purchase pressed twice quickly places only one order
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
    And I select Purchase twice in quick succession
    Then one confirmation is shown with one order number

  @DMBK-ST-012 @DMBK-TC-152
  Scenario: DMBK-TC-152 Verify an order is placed for a name with an apostrophe and hyphen
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Mary-Jane O'Neil |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
    And I select Purchase
    Then the order is placed and the confirmation is shown
    And the confirmation shows the name "Mary-Jane O'Neil"

  # ---------- DMBK-ST-013 Order form validation ----------

  @DMBK-ST-013 @DMBK-TC-073 @known-gap
  Scenario Outline: DMBK-TC-073 Verify the order is not placed when a required field is empty (<emptyField>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
      | <emptyField> | (empty)         |
    And I select Purchase
    Then the order is not placed
    And the form names "<emptyField>" as the field to fix

    Examples:
      | emptyField  |
      | Name        |
      | Credit card |
      | Month       |
      | Year        |

  @DMBK-ST-013 @DMBK-TC-074 @known-gap
  Scenario Outline: DMBK-TC-074 Verify the order is not placed when Name is too short or too long (<name>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | <name>           |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
    And I select Purchase
    Then the order is not placed
    And the form names "Name" as the field to fix

    Examples:
      | name          |
      | A             |
      | 61 characters |

  @DMBK-ST-013 @DMBK-TC-075 @known-gap
  Scenario Outline: DMBK-TC-075 Verify the order is not placed when Country or City is longer than 60 characters (<field>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
      | <field>     | 61 characters    |
    And I select Purchase
    Then the order is not placed
    And the form names "<field>" as the field to fix

    Examples:
      | field   |
      | Country |
      | City    |

  @DMBK-ST-013 @DMBK-TC-076 @known-gap
  Scenario Outline: DMBK-TC-076 Verify the order is not placed when the card number has non-digits (<card>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan |
      | Credit card | <card>      |
      | Month       | 12          |
      | Year        | next year   |
    And I select Purchase
    Then the order is not placed
    And the message "Please enter a valid card number." is shown

    Examples:
      | card                 |
      | 4111abcd11111111     |
      | 4111 1111 1111 1111  |
      | 4111-1111-1111-1111  |
      | " 4111111111111111"  |

  @DMBK-ST-013 @DMBK-TC-077 @known-gap
  Scenario Outline: DMBK-TC-077 Verify the order is refused for a card number with too few or too many digits (<card>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan |
      | Credit card | <card>      |
      | Month       | 12          |
      | Year        | next year   |
    And I select Purchase
    Then the order is not placed
    And the form names "Credit card" as the field to fix

    Examples:
      | card                 |
      | 411111111111         |
      | 41111111111111111111 |

  @DMBK-ST-013 @DMBK-TC-078 @known-gap
  Scenario: DMBK-TC-078 Verify the order is not placed when the card number fails the card-number check
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111112 |
      | Month       | 12               |
      | Year        | next year        |
    And I select Purchase
    Then the order is not placed
    And the message "Please enter a valid card number." is shown

  @DMBK-ST-013 @DMBK-TC-079 @known-gap
  Scenario Outline: DMBK-TC-079 Verify the order is not placed when Month is out of range (<month>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | <month>          |
      | Year        | next year        |
    And I select Purchase
    Then the order is not placed
    And the form names "Month" as the field to fix

    Examples:
      | month |
      | 0     |
      | 13    |
      | -1    |
      | ab    |

  @DMBK-ST-013 @DMBK-TC-080 @known-gap
  Scenario Outline: DMBK-TC-080 Verify the order is not placed when Year is in the past (<year>)
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | <year>           |
    And I select Purchase
    Then the order is not placed
    And the form names "Year" as the field to fix

    Examples:
      | year      |
      | last year |
      | 1999      |

  # In January there is no earlier month this year; TC-080 (last year) covers that case.
  @DMBK-ST-013 @DMBK-TC-081 @known-gap
  Scenario: DMBK-TC-081 Verify the order is refused when the expiry month has passed this year
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | last month       |
      | Year        | current year     |
    And I select Purchase
    Then the order is not placed
    And the form names "Year" as the field to fix

  @DMBK-ST-013 @DMBK-TC-082 @known-gap
  Scenario: DMBK-TC-082 Verify the error message appears next to the field it refers to
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111112 |
      | Month       | 12               |
      | Year        | next year        |
    And I select Purchase
    Then an error message is shown on the page next to the "Credit card" field
    And no browser pop-up was shown

  @DMBK-ST-013 @DMBK-TC-083 @known-gap
  Scenario: DMBK-TC-083 Verify what the shopper typed is kept after a validation error
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Country     | India            |
      | City        | Chennai          |
      | Credit card | 4111111111111111 |
      | Month       | 13               |
      | Year        | next year        |
    And I select Purchase
    Then the order is not placed
    And the order form still holds the typed "Name, Country, City, Credit card, Year"
    When I fill in the order form with:
      | Month | 12 |
    And I select Purchase
    Then the order is placed and the confirmation is shown

  # Automated check: the error must reach assistive technology, either as a
  # native browser alert (read out by screen readers) or in an ARIA live region.
  @DMBK-ST-013 @DMBK-TC-084 @known-gap @accessibility
  Scenario: DMBK-TC-084 Verify validation errors are announced by a screen reader
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
    And I select Purchase
    Then an error naming the "Name" field is announced to assistive technology

  # ---------- DMBK-ST-014 Place Order on an empty cart ----------

  @DMBK-ST-014 @DMBK-TC-085 @known-gap
  Scenario: DMBK-TC-085 Verify Place Order is disabled while the cart is empty
    Given the cart is empty
    When I open the cart page
    Then the page shows "Your cart is empty"
    And the Place Order button is disabled
    When I try to select Place Order
    Then no order form opens

  @DMBK-ST-014 @DMBK-TC-086 @known-gap
  Scenario: DMBK-TC-086 Verify Place Order becomes enabled after one item is added
    Given the cart is empty
    When I open the cart page
    Then the Place Order button is disabled
    When I add "Samsung galaxy s6" to the cart
    And I open the cart page
    Then the Place Order button is enabled

  @DMBK-ST-014 @DMBK-TC-087 @known-gap
  Scenario: DMBK-TC-087 Verify Place Order is disabled again after the last item is removed
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    Then the Place Order button is enabled
    When I delete "Samsung galaxy s6" from the cart
    Then the cart has 0 rows
    And the Place Order button is disabled

  # ---------- DMBK-ST-015 Order confirmation ----------

  @DMBK-ST-015 @DMBK-TC-088
  Scenario: DMBK-TC-088 Verify the confirmation shows the thank-you message and order details
    Given the cart contains "Samsung galaxy s6, MacBook Pro"
    When I place an order with valid details
    Then the confirmation heading is "Thank you for your purchase!"
    And the confirmation shows an order number
    And the confirmation shows the amount "1460 USD"
    And the confirmation shows the card as "**** **** **** 1111"
    And the confirmation shows the name "Alex Morgan"
    And the confirmation shows today's date as DD/MM/YYYY

  @DMBK-ST-015 @DMBK-TC-089
  Scenario: DMBK-TC-089 Verify the confirmation shows only the last four digits of the card
    Given the cart contains "Samsung galaxy s6"
    When I place an order with the card "4111111111111111"
    Then the confirmation shows the card as "**** **** **** 1111"
    And the page does not contain "4111111111111111"

  @DMBK-ST-015 @DMBK-TC-090
  Scenario Outline: DMBK-TC-090 Verify the card mask works for 13-digit and 19-digit cards (<card>)
    Given the cart contains "Samsung galaxy s6"
    When I place an order with the card "<card>"
    Then the confirmation shows only the last four digits "<lastFour>" of the card "<card>"

    Examples:
      | card                | lastFour |
      | 4222222222222       | 2222     |
      | 6011000000000000004 | 0004     |

  @DMBK-ST-015 @DMBK-TC-091
  Scenario: DMBK-TC-091 Verify the confirmation date is today's date in DD/MM/YYYY format
    Given the cart contains "Samsung galaxy s6"
    When I place an order with valid details
    Then the confirmation shows today's date as DD/MM/YYYY

  @DMBK-ST-015 @DMBK-TC-092
  Scenario Outline: DMBK-TC-092 Verify the amount paid matches the cart total (<amount> USD)
    Given the cart contains "<products>"
    When I open the cart page
    Then the cart total is <amount>
    When I place an order with valid details
    Then the confirmation shows the amount "<amount> USD"

    Examples:
      | products                           | amount |
      | Apple monitor 24                   | 400    |
      | Nokia lumia 1520, Nokia lumia 1520 | 1640   |
      | ASUS Full HD, Sony xperia z5       | 550    |

  @DMBK-ST-015 @DMBK-TC-093
  Scenario: DMBK-TC-093 Verify OK on the confirmation returns to the home page
    Given the cart contains "Samsung galaxy s6"
    When I place an order with valid details
    And I select OK on the confirmation
    Then the home page is shown with the product grid

  @DMBK-ST-015 @DMBK-TC-094
  Scenario: DMBK-TC-094 Verify the cart is empty after an order is placed
    Given the cart contains "Samsung galaxy s6"
    When I place an order with valid details
    And I select OK on the confirmation
    Then the home page is shown with the product grid
    When I open the cart page
    Then the page shows "Your cart is empty"
    And the cart total is 0

  @DMBK-ST-015 @DMBK-TC-095
  Scenario: DMBK-TC-095 Verify a logged-in shopper's cart stays empty after an order and re-login
    Given the registered user is logged in
    And the cart contains "Samsung galaxy s6"
    When I place an order with valid details
    And I select OK on the confirmation
    Then the home page is shown with the product grid
    When I log out
    And I log in as the registered user
    And I open the cart page
    Then the cart has 0 rows

  @DMBK-ST-015 @DMBK-TC-096
  Scenario: DMBK-TC-096 Verify Back after the confirmation does not place a second order
    Given the cart contains "Samsung galaxy s6"
    When I place an order with valid details
    And I select OK on the confirmation
    Then the home page is shown with the product grid
    When I press the browser Back button
    Then no order confirmation is shown
    And the cart has 0 rows
