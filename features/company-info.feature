@DMBK-EP-006
Feature: Company Information and Contact
  Automated from SpurQuality project DemoBlaze-06-BK, epic DMBK-EP-006.
  Scenarios tagged @known-gap check a PRD requirement the live site does not meet yet.
  Steps marked pending need a person (for example, checking the customer service inbox).

  # ---------- DMBK-ST-019 Contact the store ----------

  @DMBK-ST-019 @DMBK-TC-118
  Scenario: DMBK-TC-118 Verify Contact opens the New message form with three fields
    When I open the home page
    And I select Contact in the top menu
    Then the contact form titled "New message" opens
    And the contact form shows the fields "Contact Email, Contact Name, Message" and a "Send message" button

  @DMBK-ST-019 @DMBK-TC-119 @manual
  Scenario: DMBK-TC-119 Verify a message is sent with valid details
    When I open the home page
    And I select Contact in the top menu
    And I send a contact message with:
      | Email   | alex.morgan@example.com      |
      | Name    | Alex Morgan                  |
      | Message | Is the MacBook Pro in stock? |
    Then the message "Thanks for the message!!" is shown
    And the message has arrived in the customer service inbox with the email, name and message text

  @DMBK-ST-019 @DMBK-TC-120 @known-gap
  Scenario Outline: DMBK-TC-120 Verify an invalid email address is refused (<email>)
    When I open the home page
    And I select Contact in the top menu
    And I send a contact message with:
      | Email   | <email>                      |
      | Name    | Alex Morgan                  |
      | Message | Is the MacBook Pro in stock? |
    Then the contact message is not sent
    And the contact form names "Email" as the field to fix

    Examples:
      | email                |
      | (empty)              |
      | plainaddress         |
      | alex@                |
      | @example.com         |
      | alex@example         |
      | alex@@example.com    |
      | "alex @example.com"  |

  @DMBK-ST-019 @DMBK-TC-121 @known-gap
  Scenario: DMBK-TC-121 Verify an empty message is refused
    When I open the home page
    And I select Contact in the top menu
    And I send a contact message with:
      | Email   | alex.morgan@example.com |
      | Name    | Alex Morgan             |
      | Message | (empty)                 |
    Then the contact message is not sent
    And the contact form names "Message" as the field to fix

  @DMBK-ST-019 @DMBK-TC-122
  Scenario Outline: DMBK-TC-122 Verify valid email formats are accepted (<email>)
    When I open the home page
    And I select Contact in the top menu
    And I send a contact message with:
      | Email   | <email>                      |
      | Name    | Alex Morgan                  |
      | Message | Is the MacBook Pro in stock? |
    Then the message "Thanks for the message!!" is shown

    Examples:
      | email                   |
      | a.b@example.com         |
      | alex+shop@example.co.uk |
      | ALEX@EXAMPLE.COM        |

  # ---------- DMBK-ST-020 Learn about the store ----------

  @DMBK-ST-020 @DMBK-TC-123 @video
  Scenario: DMBK-TC-123 Verify About us opens the company video
    When I open the home page
    And I select About us in the top menu
    Then the About us window opens with the company video
    When I play the video
    Then the video is playing

  @DMBK-ST-020 @DMBK-TC-124 @video
  Scenario: DMBK-TC-124 Verify the video has all the required controls
    When I open the home page
    And I select About us in the top menu
    Then the About us window opens with the company video
    When I select the video's play/pause control
    Then the video is playing
    When I select the video's play/pause control
    Then the video is paused
    When I set the video volume to 25%
    Then the video volume has changed
    When I select the point 50% along the video's progress bar
    Then the video has jumped to about 50% of its length
    When I select the video's picture-in-picture control
    Then the video plays in a floating window
    When I select the video's fullscreen control
    Then the video fills the screen
    When I select the video's fullscreen control
    Then the video is back in the window

  @DMBK-ST-020 @DMBK-TC-125 @video
  Scenario: DMBK-TC-125 Verify closing the video window stops the video
    When I open the home page
    And I select About us in the top menu
    And I play the video
    Then the video is playing
    When I close the About us window
    Then the About us window is closed and the video is stopped
    When I select About us in the top menu
    Then the video is paused

  @DMBK-ST-020 @DMBK-TC-126 @video @accessibility
  Scenario: DMBK-TC-126 Verify the video controls can be operated with the keyboard
    When I open the home page
    And I press Tab until the About us menu item has focus
    And I press the "Enter" key
    Then the About us window opens with the company video
    And every video control can be operated from the keyboard
    When I press Tab until the About us Close button has focus
    And I press the "Enter" key
    Then the About us window is closed and the video is stopped

  # ---------- DMBK-ST-021 Find store details ----------

  @DMBK-ST-021 @DMBK-TC-127
  Scenario: DMBK-TC-127 Verify the footer shows the About Us statement and Get in Touch details
    When I open the home page
    Then the footer is shown
    And the footer shows an "About Us" statement
    And the footer's "Get in Touch" section shows "Address: 2390 El Camino Real, Phone: +440 123456, Email: demo@blazemeter.com"

  @DMBK-ST-021 @DMBK-TC-128
  Scenario: DMBK-TC-128 Verify the footer ends with the copyright text
    When I open the home page
    Then the footer is shown
    And the last line of the page reads "Copyright © Product Store"

  @DMBK-ST-021 @DMBK-TC-129
  Scenario Outline: DMBK-TC-129 Verify the footer is shown on every page (<page>)
    When I open the <page>
    Then the footer is shown
    And the footer shows an "About Us" statement
    And the footer's "Get in Touch" section shows "Address: 2390 El Camino Real, Phone: +440 123456, Email: demo@blazemeter.com"
    And the last line of the page reads "Copyright © Product Store"

    Examples:
      | page                                 |
      | home page                            |
      | Phones category                      |
      | product page for "Samsung galaxy s6" |
      | cart page                            |
