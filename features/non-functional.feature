@DMBK-EP-007
Feature: Non-Functional Quality
  Automated from SpurQuality project DemoBlaze-06-BK, epic DMBK-EP-007.
  Scenarios tagged @known-gap check a PRD requirement the live site does not meet yet.
  Scenarios tagged @performance and @serial measure time and must run on their own (not in parallel).
  Scenarios tagged @manual need access a test cannot have (databases, logs, monitoring); their steps are pending.

  # ---------- DMBK-ST-022 Fast pages and actions ----------

  @DMBK-ST-022 @DMBK-TC-130 @performance @serial
  Scenario Outline: DMBK-TC-130 Verify every page shows its main content within 2 seconds (<page>)
    Given the page under test is the <page>
    When I open the page under test 5 times with an empty cache, timing until its main content is visible
    Then every run showed the main content within 2 seconds

    Examples:
      | page                    |
      | home page               |
      | product page            |
      | cart page (with 2 items) |

  @DMBK-ST-022 @DMBK-TC-131 @performance @serial
  Scenario Outline: DMBK-TC-131 Verify cart and order actions respond within 1 second (<action>)
    When I perform "<action>" 5 times, timing until its result is shown
    Then every run showed the result within 1 second

    Examples:
      | action                                   |
      | Add to cart (product page)               |
      | Delete (cart page)                       |
      | Purchase (order form with valid details) |

  @DMBK-ST-022 @DMBK-TC-132 @performance @serial
  Scenario: DMBK-TC-132 Verify a guest can go from home page to order confirmation in under 2 minutes
    Given I start a timer
    When I open the home page
    And I select the "Phones" category
    And I select the name of "Samsung galaxy s6"
    And I select Add to cart
    Then the message "Product added" or "Product added to cart." is shown
    When I place an order with valid details
    Then the order is placed and the confirmation is shown
    And the timer shows under 2 minutes

  # ---------- DMBK-ST-023 Keep my account and card details safe ----------

  @DMBK-ST-023 @DMBK-TC-133
  Scenario Outline: DMBK-TC-133 Verify plain HTTP requests are redirected to HTTPS (<address>)
    When I open the address "<address>"
    Then the browser is redirected to the same page over HTTPS

    Examples:
      | address                                   |
      | http://www.demoblaze.com                  |
      | http://www.demoblaze.com/cart.html        |
      | http://www.demoblaze.com/prod.html?idp_=1 |

  @DMBK-ST-023 @DMBK-TC-134
  Scenario: DMBK-TC-134 Verify every page and resource is loaded over HTTPS
    Given I record every network request
    And the cart contains "Samsung galaxy s6"
    When I open the home page
    And I open the product page for "Samsung galaxy s6"
    And I open the cart page
    And I select Place Order
    Then every recorded request used HTTPS
    And the browser reported no mixed content

  @DMBK-ST-023 @DMBK-TC-135 @known-gap
  Scenario: DMBK-TC-135 Verify the login session cookie is secure and cannot be read by page scripts
    Given a registered user exists
    When I open the home page
    And I log in as the registered user
    Then the session cookie has the Secure and HttpOnly flags
    And page scripts cannot read the session cookie

  @DMBK-ST-023 @DMBK-TC-136
  Scenario: DMBK-TC-136 Verify the password is never shown or sent back by the store
    Given I record every network response
    When I open the home page
    And I sign up with a new username and the password "Abcd1234"
    Then the message "Sign up successful." is shown
    When I log in with the new account
    Then the top menu shows Welcome for the new account
    And no recorded response contains "Abcd1234" in plain or encoded form
    And the text "Abcd1234" does not appear on the page or in the browser console

  @DMBK-ST-023 @DMBK-TC-137 @manual
  Scenario: DMBK-TC-137 Verify passwords are stored only in hashed form
    When I open the home page
    And I sign up with a new username and the password "Abcd1234"
    Then the message "Sign up successful." is shown
    And the stored record for the new account holds a hash of the password, not the password or a reversible encoding
    And the application logs do not contain "Abcd1234"

  @DMBK-ST-023 @DMBK-TC-138 @known-gap
  Scenario: DMBK-TC-138 Verify the full card number is never displayed after entry
    Given I record every network response
    And the cart contains "Samsung galaxy s6"
    When I place an order with the card "4111111111111111"
    Then the order is placed and the confirmation is shown
    And the page does not contain "4111111111111111"
    When I open the cart page
    Then the page does not contain "4111111111111111"
    When I open the home page
    Then the page does not contain "4111111111111111"
    And no recorded response contains "4111111111111111"

  @DMBK-ST-023 @DMBK-TC-139 @manual
  Scenario: DMBK-TC-139 Verify card numbers are not stored in plain text
    Given the cart contains "Samsung galaxy s6"
    When I place an order with the card "4111111111111111"
    Then the order is placed and the confirmation is shown
    And the stored order does not hold the full card number in plain text
    And the application logs do not contain "4111111111111111"

  # ---------- DMBK-ST-024 Assistive technology and keyboard ----------

  @DMBK-ST-024 @DMBK-TC-140 @accessibility
  Scenario Outline: DMBK-TC-140 Verify every page passes an automated WCAG 2.2 AA scan (<page>)
    Given the cart contains "Samsung galaxy s6"
    When I show the <page> for the accessibility scan
    Then an automated WCAG 2.2 AA scan reports no violations

    Examples:
      | page            |
      | home page       |
      | product page    |
      | cart page       |
      | order form      |
      | sign-up form    |
      | log-in form     |
      | contact form    |
      | About us window |

  @DMBK-ST-024 @DMBK-TC-141 @accessibility
  Scenario Outline: DMBK-TC-141 Verify every form field has a visible label linked to it (<form>)
    Given the cart contains "Samsung galaxy s6"
    When I show the <form> form for the accessibility scan
    Then every field in the form has a visible label
    And selecting each label puts focus in its field

    Examples:
      | form    |
      | Sign up |
      | Log in  |
      | Contact |
      | Order   |

  @DMBK-ST-024 @DMBK-TC-142 @accessibility @known-gap
  Scenario Outline: DMBK-TC-142 Verify messages are shown next to their subject and announced by a screen reader (<trigger>)
    Given a registered user exists
    When I cause the "<trigger>" message
    Then the message is shown on the page, not in a browser pop-up
    And the message is in a live region that a screen reader announces

    Examples:
      | trigger               |
      | add to cart           |
      | empty log-in submit   |
      | wrong password        |
      | invalid contact email |

  @DMBK-ST-024 @DMBK-TC-143 @accessibility
  Scenario Outline: DMBK-TC-143 Verify every main journey can be completed with the keyboard alone (<journey>)
    Given a registered user exists
    When I complete the "<journey>" journey with the keyboard alone
    Then every step of the journey was completed
    And focus was always visible and never trapped

    Examples:
      | journey            |
      | browse by category |
      | add to cart        |
      | checkout           |
      | sign up            |
      | log in             |
      | contact            |

  # ---------- DMBK-ST-025 Browsers and devices ----------

  @DMBK-ST-025 @DMBK-TC-144 @cross-browser
  Scenario Outline: DMBK-TC-144 Verify the main journeys work in each browser (<browser>)
    When I run the main journeys in <browser>
    Then every main journey worked in that browser

    Examples:
      | browser  |
      | chromium |
      | msedge   |
      | firefox  |
      | webkit   |

  @DMBK-ST-025 @DMBK-TC-145
  Scenario: DMBK-TC-145 Verify the store is usable at 360 px width without horizontal scrolling
    Given the cart contains "Samsung galaxy s6"
    When I set the browser window to 360 px wide
    Then the top menu can be opened and used
    And the home, product, cart and order pages are usable without horizontal scrolling

  @DMBK-ST-025 @DMBK-TC-146
  Scenario Outline: DMBK-TC-146 Verify the layout is usable from mobile to desktop widths (<width> px)
    Given the cart contains "Samsung galaxy s6"
    When I set the browser window to <width> px wide
    Then the home, product, cart and order pages are usable without horizontal scrolling
    And no control on those pages is cut off or covered

    Examples:
      | width |
      | 360   |
      | 768   |
      | 1280  |
      | 1920  |

  # ---------- DMBK-ST-026 Recover gracefully from failures ----------

  @DMBK-ST-026 @DMBK-TC-147 @known-gap
  Scenario: DMBK-TC-147 Verify a failed Delete shows a friendly message and keeps the cart
    Given the cart contains "Samsung galaxy s6, MacBook Pro"
    When I open the cart page
    And the browser goes offline
    And I delete "MacBook Pro" from the cart
    Then a friendly message explains that the action failed and what to do next
    When the browser goes back online
    And I open the cart page
    Then the cart lists exactly "Samsung galaxy s6, MacBook Pro"

  @DMBK-ST-026 @DMBK-TC-148 @known-gap
  Scenario: DMBK-TC-148 Verify a failed Purchase shows a friendly message and keeps the cart
    Given the cart contains "Samsung galaxy s6"
    When I open the cart page
    And I select Place Order
    And I fill in the order form with:
      | Name        | Alex Morgan      |
      | Credit card | 4111111111111111 |
      | Month       | 12               |
      | Year        | next year        |
    And the browser goes offline
    And I select Purchase
    Then a friendly message explains that the action failed and what to do next
    When the browser goes back online
    And I open the cart page
    Then the cart lists "Samsung galaxy s6" 1 time

  @DMBK-ST-026 @DMBK-TC-149 @manual
  Scenario: DMBK-TC-149 Verify the store is available at least 99.5% of each month
    Given an uptime monitor checks the home page at least every minute
    Then the monitor's availability for the last calendar month is at least 99.5%

  # ---------- DMBK-ST-027 Stable identifiers for automated testing ----------

  @DMBK-ST-027 @DMBK-TC-150 @known-gap
  Scenario Outline: DMBK-TC-150 Verify key elements have a stable, unique identifier (<element>)
    Given the cart contains "Samsung galaxy s6"
    When I look at the <element>
    Then each of them has an identifier meant for testing
    And no two elements on the page share an identifier

    Examples:
      | element                      |
      | top menu items               |
      | category links               |
      | product cards                |
      | Add to cart                  |
      | cart rows                    |
      | Delete                       |
      | Place Order                  |
      | every form field and button  |
      | confirmation messages        |

  @DMBK-ST-027 @DMBK-TC-151
  Scenario: DMBK-TC-151 Verify identifiers do not change between releases
    Given the cart contains "Samsung galaxy s6"
    When I record the identifiers of all key elements
    Then every identifier matches the previous release, except for removed elements
