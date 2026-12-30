@DMBK-EP-005
Feature: Customer Accounts
  Automated from SpurQuality project DemoBlaze-06-BK, epic DMBK-EP-005.
  Scenarios tagged @known-gap check a PRD requirement the live site does not meet yet.

  # ---------- DMBK-ST-016 Sign up ----------

  @DMBK-ST-016 @DMBK-TC-097
  Scenario: DMBK-TC-097 Verify Sign up opens a form with Username and Password
    When I open the home page
    And I select Sign up in the top menu
    Then the sign up form opens with Username and Password fields

  @DMBK-ST-016 @DMBK-TC-098
  Scenario: DMBK-TC-098 Verify the password is hidden as it is typed
    When I open the home page
    And I select Sign up in the top menu
    And I type "Secret123" into the sign up Password field
    Then the sign up Password field shows the typed characters masked

  @DMBK-ST-016 @DMBK-TC-099
  Scenario: DMBK-TC-099 Verify a new user can sign up with an 8-character password
    When I open the home page
    And I sign up with a new username and the password "Abcd1234"
    Then the message "Sign up successful." is shown

  @DMBK-ST-016 @DMBK-TC-100
  Scenario Outline: DMBK-TC-100 Verify sign up is refused when a field is empty (<username>, <password>)
    When I open the home page
    And I sign up with the username "<username>" and the password "<password>"
    Then the message "Please fill out Username and Password." is shown
    And no account was created for the username "<username>"

    Examples:
      | username     | password |
      | (empty)      | Abcd1234 |
      | (new unique) | (empty)  |
      | (empty)      | (empty)  |

  @DMBK-ST-016 @DMBK-TC-101 @known-gap
  Scenario: DMBK-TC-101 Verify sign up is refused for a username that is already taken
    Given a registered user exists
    When I open the home page
    And I sign up with the username "(registered username)" and the password "Abcd1234"
    Then the message "This user already exists." is shown

  @DMBK-ST-016 @DMBK-TC-102 @known-gap
  Scenario Outline: DMBK-TC-102 Verify sign up is refused for a password shorter than 8 characters (<note>)
    When I open the home page
    And I sign up with the username "(new unique)" and the password "<password>"
    Then the message "Password must be at least 8 characters." is shown
    And no account was created for the username "(new unique)"

    Examples:
      | password | note         |
      | Abc1234  | 7 characters |
      | A        | 1 character  |

  @DMBK-ST-016 @DMBK-TC-103
  Scenario: DMBK-TC-103 Verify a newly created account can log in
    When I open the home page
    And I sign up with a new username and the password "Abcd1234"
    Then the message "Sign up successful." is shown
    When I log in with the new account
    Then the top menu shows Welcome for the new account

  @DMBK-ST-016 @DMBK-TC-104 @known-gap
  Scenario: DMBK-TC-104 Verify signing up twice quickly with the same details creates one account
    When I open the home page
    And I submit the sign up form twice in quick succession with a new username and the password "Abcd1234"
    Then the message "Sign up successful." has been shown exactly 1 time
    And any other sign up message shown is "This user already exists."

  @DMBK-ST-016 @DMBK-TC-105
  Scenario: DMBK-TC-105 Verify the password is never shown after sign up
    When I open the home page
    And I sign up with a new username and the password "Abcd1234"
    Then the message "Sign up successful." is shown
    And the text "Abcd1234" does not appear on the page or in the browser console

  # ---------- DMBK-ST-017 Log in ----------

  @DMBK-ST-017 @DMBK-TC-106
  Scenario: DMBK-TC-106 Verify Log in opens a form with Username and Password
    When I open the home page
    And I select Log in in the top menu
    Then the log in form opens with Username and Password fields

  @DMBK-ST-017 @DMBK-TC-107
  Scenario: DMBK-TC-107 Verify a registered user can log in
    Given a registered user exists
    When I open the home page
    And I log in as the registered user
    Then the log in form is closed
    And I am logged in as the registered user

  @DMBK-ST-017 @DMBK-TC-108
  Scenario Outline: DMBK-TC-108 Verify login is refused when a field is empty (<username>, <password>)
    Given a registered user exists
    When I open the home page
    And I log in with the username "<username>" and the password "<password>"
    Then the message "Please fill out Username and Password." is shown
    And I am not logged in to the store

    Examples:
      | username              | password              |
      | (empty)               | (registered password) |
      | (registered username) | (empty)               |
      | (empty)               | (empty)               |

  @DMBK-ST-017 @DMBK-TC-109
  Scenario: DMBK-TC-109 Verify login is refused for a username that does not exist
    When I open the home page
    And I log in with the username "(unknown)" and the password "Abcd1234"
    Then the message "User does not exist." is shown
    And I am not logged in to the store

  @DMBK-ST-017 @DMBK-TC-110
  Scenario: DMBK-TC-110 Verify login is refused for a wrong password
    Given a registered user exists
    When I open the home page
    And I log in with the username "(registered username)" and the password "WrongPass1"
    Then the message "Wrong password." is shown
    And I am not logged in to the store

  @DMBK-ST-017 @DMBK-TC-111
  Scenario: DMBK-TC-111 Verify a shopper can log in after a failed attempt
    Given a registered user exists
    When I open the home page
    And I log in with the username "(registered username)" and the password "WrongPass1"
    Then the message "Wrong password." is shown
    When I log in with the username "(registered username)" and the password "(registered password)"
    Then I am logged in as the registered user

  @DMBK-ST-017 @DMBK-TC-112
  Scenario: DMBK-TC-112 Verify the saved cart is shown after logging in
    Given a registered user exists
    And the registered user's account cart contains "Dell i7 8gb"
    When I open the home page
    And I log in as the registered user
    And I open the cart page
    Then the cart lists "Dell i7 8gb" 1 time

  @DMBK-ST-017 @DMBK-TC-153
  Scenario Outline: DMBK-TC-153 Verify login is refused for attacker-style input in the fields (<username>, <password>)
    Given a registered user exists
    When I open the home page
    And I log in with the username "<username>" and the password "<password>"
    Then the message "User does not exist." or "Wrong password." is shown
    And I am not logged in to the store
    And no injected script ran on the page

    Examples:
      | username                  | password    |
      | ' OR '1'='1               | ' OR '1'='1 |
      | (registered username)     | ' OR '1'='1 |
      | <script>alert(1)</script> | Abcd1234    |

  # ---------- DMBK-ST-018 Log out ----------

  @DMBK-ST-018 @DMBK-TC-113
  Scenario: DMBK-TC-113 Verify Log out ends the session and returns to the home page
    Given the registered user is logged in
    When I open the product page for "Nexus 6"
    Then the product page for "Nexus 6" is shown
    When I log out
    Then the home page is shown with the product grid
    And I am not logged in to the store

  @DMBK-ST-018 @DMBK-TC-114
  Scenario: DMBK-TC-114 Verify the account's cart is not shown after logging out
    Given a registered user exists
    And the registered user's account cart contains "MacBook air"
    And the registered user is logged in
    When I open the home page
    And I log out
    And I open the cart page
    Then the cart does not list "MacBook air"

  @DMBK-ST-018 @DMBK-TC-115
  Scenario: DMBK-TC-115 Verify Back after logging out does not restore the session
    Given a registered user exists
    And the registered user's account cart contains "Sony vaio i5"
    And the registered user is logged in
    When I open the cart page
    Then the cart lists "Sony vaio i5" 1 time
    When I log out
    Then I am not logged in to the store
    When I press the browser Back button
    Then I am not logged in to the store
    And the cart does not list "Sony vaio i5"

  @DMBK-ST-018 @DMBK-TC-116
  Scenario: DMBK-TC-116 Verify reloading the page after logging out keeps the shopper logged out
    Given the registered user is logged in
    When I open the home page
    And I log out
    And I reload the page
    Then I am not logged in to the store

  @DMBK-ST-018 @DMBK-TC-117
  Scenario: DMBK-TC-117 Verify logging out in one tab logs the shopper out in other tabs
    Given the registered user is logged in
    When I open the home page
    And I open the store in a second tab
    And I switch to tab 1
    And I log out
    And I switch to tab 2
    And I reload the page
    Then I am not logged in to the store
