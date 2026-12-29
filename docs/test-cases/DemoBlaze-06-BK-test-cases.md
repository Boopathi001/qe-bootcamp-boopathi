# Manual Test Cases: DemoBlaze-06-BK

| | |
|---|---|
| **Project** | DemoBlaze-06-BK (SpurQuality) |
| **Source** | Stories DMBK-ST-001 to DMBK-ST-027, from docs/demoblaze-prd.md |
| **Application** | https://www.demoblaze.com |
| **Format** | SpurQuality manual test cases (not yet uploaded) |
| **Status** | Draft for review |

## How to read this document

- **Priority** follows the story priority: Must = High, Should = Medium, Could = Low.
- **Tags** give the area and the design technique: HappyPath, Negative, Boundary,
  StateTransition, DecisionTable, ErrorGuessing, NonFunctional.
- Test cases are written against the requirements in the stories. Where the live
  site behaves differently today, the test is expected to fail until the site
  matches the requirement. These are marked **Known gap (live site)**.
- Product names and prices come from the launch catalogue in the PRD.

## Coverage summary

| Epic | Stories | Test cases |
|---|---|---|
| DMBK-EP-001 Storefront and Browsing | ST-001 to ST-005 | TC-001 to TC-030 |
| DMBK-EP-002 Product Page | ST-006 to ST-008 | TC-031 to TC-043 |
| DMBK-EP-003 Shopping Cart | ST-009 to ST-011 | TC-044 to TC-060 |
| DMBK-EP-004 Checkout and Order Confirmation | ST-012 to ST-015 | TC-061 to TC-096, TC-152 |
| DMBK-EP-005 Customer Accounts | ST-016 to ST-018 | TC-097 to TC-117, TC-153 |
| DMBK-EP-006 Company Information and Contact | ST-019 to ST-021 | TC-118 to TC-129 |
| DMBK-EP-007 Non-Functional Quality | ST-022 to ST-027 | TC-130 to TC-151 |
| **Total** | **27 stories** | **153 test cases** |

## Review log (qa_test_case_review, standard depth)

Verdict: **Approved with Minor Issues**. Overall 86, coverage 88, quality 84.
0 Critical, 6 Major, 3 Minor/Suggestion. Changes are marked [FIXED: TC-R-nnn] or [ADDED: TC-R-nnn].

| ID | Severity | Test case | Finding | Action |
|---|---|---|---|---|
| TC-R-001 | Major | TC-071, 072, 088 to 096, 132, 144, 148 | Test data said only "Valid required fields" | Replaced with explicit values |
| TC-R-002 | Major | TC-104 | Expected result "At most one" was not deterministic | Now: exactly one account; second submission refused |
| TC-R-003 | Major | TC-060 | Boundary steps were out of order and could not be run in sequence | Rewritten: 6 days 23 hours, then exactly 7 days |
| TC-R-004 | Major | TC-018 | "No reload" could not be checked objectively | Uses a console marker that a reload would clear |
| TC-R-005 | Major | ST-012 | No valid name containing punctuation | Added TC-152 |
| TC-R-006 | Major | ST-017 | No attacker-style input on the login path | Added TC-153 |
| TC-R-008 | Minor | TC-081 | Cannot run in January | Precondition points to TC-080 for January |
| TC-R-009 | Minor | TC-061 | Total format on the form was not stated | Expected result now says "the same amount as the cart" |
| TC-R-010 | Suggestion | All | Test cases do not cite the acceptance criterion number | Not applied; story ID gives traceability |

Questions for the product owner raised by the review (not turned into tests, because the stories do not say):
- Should a Name of only spaces count as empty? (ST-012)
- Should the order form keep or clear what was typed after Close and reopen? (ST-012)
- Is Contact Name required? (ST-019)

## Shared test data

| Name | Value |
|---|---|
| Registered user | A username and password created for testing (8+ character password) |
| Second registered user | A different test account, for cart separation checks |
| Valid card number | 4111111111111111 (16 digits, passes the card-number check) |
| Valid 13-digit card | 4222222222222 (passes the card-number check) |
| Valid 19-digit card | 6011000000000000004 (passes the card-number check) |
| Card failing the check | 4111111111111112 |
| Products used | Samsung galaxy s6 ($360), Nokia lumia 1520 ($820), MacBook Pro ($1100), Apple monitor 24 ($400) |

---

# Epic DMBK-EP-001: Storefront and Browsing

## DMBK-ST-001: See the store when I arrive

### TC-001: Verify the home page browser tab title is STORE
Module: Storefront | Story ID: DMBK-ST-001 | Priority: High | Tags: storefront, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the store home page | https://www.demoblaze.com | The home page loads |
| 2 | Read the browser tab title | N/A | The tab title is exactly "STORE" |

### TC-002: Verify the home page shows all main sections
Module: Storefront | Story ID: DMBK-ST-001 | Priority: High | Tags: storefront, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the store home page | https://www.demoblaze.com | The home page loads |
| 2 | Look at the top of the page | N/A | A top menu is shown |
| 3 | Look below the top menu | N/A | A promotional carousel is shown |
| 4 | Look at the side of the page | N/A | A category menu is shown |
| 5 | Look at the main area | N/A | A grid of products is shown |
| 6 | Scroll to the bottom of the page | N/A | A footer is shown |

### TC-003: Verify the top menu shows the guest menu items
Module: Storefront | Story ID: DMBK-ST-001 | Priority: High | Tags: storefront, HappyPath

Precondition: The shopper is not logged in.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the store home page | N/A | The home page loads |
| 2 | Read the items in the top menu | N/A | The menu shows Home, Contact, About us, Cart, Log in and Sign up |
| 3 | Look for logged-in items | N/A | "Welcome username" and Log out are not shown |

### TC-004: Verify the top menu shows Welcome and Log out when logged in
Module: Storefront | Story ID: DMBK-ST-001 | Priority: High | Tags: storefront, StateTransition

Precondition: A registered user account exists.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and log in | Registered user | Login succeeds |
| 2 | Read the items in the top menu | N/A | The menu shows "Welcome <username>" and Log out |
| 3 | Look for Log in and Sign up | N/A | Log in and Sign up are not shown |
| 4 | Log out | N/A | The menu shows Log in and Sign up again, and the Welcome text and Log out are gone |

### TC-005: Verify the logo returns the shopper to the home page from any page
Module: Storefront | Story ID: DMBK-ST-001 | Priority: High | Tags: storefront, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product page | Samsung galaxy s6 | The product page is shown |
| 2 | Select the PRODUCT STORE logo | N/A | The home page is shown with the product grid |
| 3 | Open the Cart page | N/A | The cart page is shown |
| 4 | Select the PRODUCT STORE logo | N/A | The home page is shown with the product grid |

### TC-006: Verify the Home menu item returns the shopper to the home page
Module: Storefront | Story ID: DMBK-ST-001 | Priority: High | Tags: storefront, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product page | MacBook Pro | The product page is shown |
| 2 | Select Home in the top menu | N/A | The home page is shown with the product grid |
| 3 | Open the Cart page | N/A | The cart page is shown |
| 4 | Select Home in the top menu | N/A | The home page is shown with the product grid |

### TC-007: Verify the home page main content appears within 2 seconds
Module: Storefront | Story ID: DMBK-ST-001 | Priority: High | Tags: storefront, NonFunctional, Boundary

Precondition: The browser is set to a typical home broadband or 4G connection speed (agree the exact profile with the team).

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Clear the browser cache | N/A | Cache is empty |
| 2 | Open the store home page and start timing | https://www.demoblaze.com | Page starts loading |
| 3 | Stop timing when the product grid is visible | N/A | The main content is visible within 2 seconds |

## DMBK-ST-002: See promotions

### TC-008: Verify the promotional carousel has three slides
Module: Storefront | Story ID: DMBK-ST-002 | Priority: Low | Tags: storefront, carousel, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the store home page | N/A | The carousel is shown |
| 2 | Count the slide indicators | N/A | There are exactly three indicators |
| 3 | Move through every slide using the next arrow | N/A | Exactly three different slides are shown |

### TC-009: Verify the carousel moves to the next slide automatically
Module: Storefront | Story ID: DMBK-ST-002 | Priority: Low | Tags: storefront, carousel, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and note the active slide | N/A | Slide 1 is active |
| 2 | Wait without touching the page | Wait up to 10 seconds | The carousel moves to the next slide on its own |
| 3 | Keep waiting | Wait up to 10 seconds | The carousel moves on again |

### TC-010: Verify the next arrow moves the carousel forward one slide
Module: Storefront | Story ID: DMBK-ST-002 | Priority: Low | Tags: storefront, carousel, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and note the active slide | N/A | One slide is active |
| 2 | Select the next arrow | N/A | The following slide is shown and its indicator is active |

### TC-011: Verify the previous arrow moves the carousel back one slide
Module: Storefront | Story ID: DMBK-ST-002 | Priority: Low | Tags: storefront, carousel, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select the next arrow once | N/A | Slide 2 is active |
| 2 | Select the previous arrow | N/A | Slide 1 is shown and its indicator is active |

### TC-012: Verify selecting a slide indicator shows that slide
Module: Storefront | Story ID: DMBK-ST-002 | Priority: Low | Tags: storefront, carousel, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The carousel is shown |
| 2 | Select the third indicator | Indicator 3 | Slide 3 is shown and indicator 3 is marked active |
| 3 | Select the first indicator | Indicator 1 | Slide 1 is shown and indicator 1 is marked active |

### TC-013: Verify the carousel can be operated with the keyboard
Module: Storefront | Story ID: DMBK-ST-002 | Priority: Low | Tags: storefront, carousel, accessibility, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and press Tab until the next arrow has focus | Tab key | The next arrow shows a visible focus indicator |
| 2 | Press Enter | Enter key | The carousel moves to the next slide |
| 3 | Move focus to the previous arrow and press Enter | Tab, Enter | The carousel moves back one slide |
| 4 | Move focus to a slide indicator and press Enter | Tab, Enter | The selected slide is shown |

## DMBK-ST-003: Browse by category

### TC-014: Verify the CATEGORIES menu lists Phones, Laptops and Monitors in order
Module: Storefront | Story ID: DMBK-ST-003 | Priority: High | Tags: storefront, categories, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the store home page | N/A | The category menu is shown |
| 2 | Read the menu heading | N/A | The heading is "CATEGORIES" |
| 3 | Read the category links from top to bottom | N/A | The links are Phones, Laptops, Monitors, in that order, and no others |

### TC-015: Verify the Phones category shows only the 7 phones
Module: Storefront | Story ID: DMBK-ST-003 | Priority: High | Tags: storefront, categories, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select Phones | N/A | The product grid updates |
| 2 | Read the product names in the grid | Samsung galaxy s6, Nokia lumia 1520, Nexus 6, Samsung galaxy s7, Iphone 6 32gb, Sony xperia z5, HTC One M9 | Exactly these 7 products are shown |
| 3 | Check for laptops or monitors | N/A | No laptop or monitor is shown |

### TC-016: Verify the Laptops category shows only the 6 laptops
Module: Storefront | Story ID: DMBK-ST-003 | Priority: High | Tags: storefront, categories, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select Laptops | N/A | The product grid updates |
| 2 | Read the product names in the grid | Sony vaio i5, Sony vaio i7, MacBook air, Dell i7 8gb, 2017 Dell 15.6 Inch, MacBook Pro | Exactly these 6 products are shown |
| 3 | Check for phones or monitors | N/A | No phone or monitor is shown |

### TC-017: Verify the Monitors category shows only the 2 monitors
Module: Storefront | Story ID: DMBK-ST-003 | Priority: High | Tags: storefront, categories, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select Monitors | N/A | The product grid updates |
| 2 | Read the product names in the grid | Apple monitor 24, ASUS Full HD | Exactly these 2 products are shown |
| 3 | Check for phones or laptops | N/A | No phone or laptop is shown |

### TC-018: Verify selecting a category does not reload the page
Module: Storefront | Story ID: DMBK-ST-003 | Priority: High | Tags: storefront, categories, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and note the page address | N/A | Address noted |
| 2 | In the browser console set a marker, then select Laptops | window.__noReload = true | The product grid updates to the 6 laptops [FIXED: TC-R-004] |
| 3 | In the console, read the marker | window.__noReload | It still returns true, proving the page was not reloaded [FIXED: TC-R-004] |

### TC-019: Verify Home shows all products again after filtering by category
Module: Storefront | Story ID: DMBK-ST-003 | Priority: High | Tags: storefront, categories, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select Monitors | N/A | Only the 2 monitors are shown |
| 2 | Select Home in the top menu | N/A | Products from all categories are shown again (page 1 of all products) |

### TC-020: Verify the logo shows all products again after filtering by category
Module: Storefront | Story ID: DMBK-ST-003 | Priority: High | Tags: storefront, categories, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select Phones | N/A | Only the 7 phones are shown |
| 2 | Select the PRODUCT STORE logo | N/A | Products from all categories are shown again (page 1 of all products) |

### TC-021: Verify switching between categories always shows the right products
Module: Storefront | Story ID: DMBK-ST-003 | Priority: High | Tags: storefront, categories, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Select Phones | N/A | Only the 7 phones are shown |
| 2 | Select Laptops | N/A | Only the 6 laptops are shown, with no phones left over |
| 3 | Select Monitors | N/A | Only the 2 monitors are shown, with no laptops left over |
| 4 | Select Phones again | N/A | Only the 7 phones are shown |

### TC-022: Verify selecting the same category twice in a row keeps the same results
Module: Storefront | Story ID: DMBK-ST-003 | Priority: High | Tags: storefront, categories, ErrorGuessing

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Select Laptops | N/A | Only the 6 laptops are shown |
| 2 | Select Laptops again, quickly, twice | N/A | Still only the 6 laptops are shown, with no duplicates |

## DMBK-ST-004: Scan products quickly

### TC-023: Verify each product card shows image, name, price and description
Module: Storefront | Story ID: DMBK-ST-004 | Priority: High | Tags: storefront, product-card, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The product grid is shown |
| 2 | Check every product card on page 1 and page 2 | All 15 products | Each card shows an image, a name, a price and a short description |

### TC-024: Verify product prices are shown in US dollars with a dollar sign
Module: Storefront | Story ID: DMBK-ST-004 | Priority: High | Tags: storefront, product-card, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The product grid is shown |
| 2 | Read the price on each listed product | Samsung galaxy s6 = $360; Nokia lumia 1520 = $820; Sony vaio i5 = $790; Apple monitor 24 = $400 | Each price starts with "$" and matches the launch catalogue |
| 3 | Check all 15 products against the catalogue | PRD section 8 | Every price matches the catalogue |

### TC-025: Verify selecting a product image opens that product's page
Module: Storefront | Story ID: DMBK-ST-004 | Priority: High | Tags: storefront, product-card, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The product grid is shown |
| 2 | Select the image of a product | Nokia lumia 1520 | The product page for Nokia lumia 1520 opens |

### TC-026: Verify selecting a product name opens that product's page
Module: Storefront | Story ID: DMBK-ST-004 | Priority: High | Tags: storefront, product-card, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The product grid is shown |
| 2 | Select the name of a product | Sony vaio i7 | The product page for Sony vaio i7 opens |

### TC-027: Verify each product description is 1 to 3 sentences and matches its product
Module: Storefront | Story ID: DMBK-ST-004 | Priority: High | Tags: storefront, product-card, Boundary

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The product grid is shown |
| 2 | Read the description on each of the 15 product cards | All 15 products | Each description has at least 1 and no more than 3 sentences |
| 3 | Compare each description with its product name | All 15 products | Each description describes the product it is shown with |

## DMBK-ST-005: Move between pages of products

### TC-028: Verify page 1 of the home page shows 9 products with Next only
Module: Storefront | Story ID: DMBK-ST-005 | Priority: High | Tags: storefront, pagination, Boundary

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The product grid is shown |
| 2 | Count the products in the grid | N/A | Exactly 9 products are shown |
| 3 | Look for paging controls | N/A | Next is shown and Previous is not shown |

### TC-029: Verify page 2 shows the remaining 6 products with Previous only
Module: Storefront | Story ID: DMBK-ST-005 | Priority: High | Tags: storefront, pagination, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select Next | N/A | Page 2 is shown |
| 2 | Count the products in the grid | N/A | Exactly 6 products are shown, none of which were on page 1 |
| 3 | Look for paging controls | N/A | Previous is shown and Next is not shown |
| 4 | Select Previous | N/A | The same 9 products as page 1 are shown again, with Next only |

### TC-030: Verify no paging controls are shown for categories that fit on one page
Module: Storefront | Story ID: DMBK-ST-005 | Priority: High | Tags: storefront, pagination, Boundary

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Select Phones | 7 products | 7 products are shown and neither Next nor Previous is shown |
| 2 | Select Laptops | 6 products | 6 products are shown and neither Next nor Previous is shown |
| 3 | Select Monitors | 2 products | 2 products are shown and neither Next nor Previous is shown |

---

# Epic DMBK-EP-002: Product Page

## DMBK-ST-006: View product details

### TC-031: Verify the product page shows image, name, price, description and Add to cart
Module: Product | Story ID: DMBK-ST-006 | Priority: High | Tags: product-page, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product page from the home page | Samsung galaxy s6 | The product page opens |
| 2 | Check the image | N/A | A large product image is shown |
| 3 | Check the name | N/A | The name "Samsung galaxy s6" is shown |
| 4 | Check the price | N/A | The price "$360" is shown with the note "*includes tax" |
| 5 | Check the description | N/A | A "Product description" section shows the product's description |
| 6 | Check for the button | N/A | An "Add to cart" button is shown |

### TC-032: Verify every product page shows the catalogue price
Module: Product | Story ID: DMBK-ST-006 | Priority: High | Tags: product-page, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open each product page in turn | All 15 products | Each product page opens |
| 2 | Compare each price with the launch catalogue | PRD section 8 | Each price matches the catalogue, in US dollars, with "*includes tax" |

### TC-033: Verify a product page opened directly from its address shows the same product
Module: Product | Story ID: DMBK-ST-006 | Priority: High | Tags: product-page, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product page and copy its address | MacBook Pro | Address copied |
| 2 | Close the tab, open a new browser window and paste the address | Copied address | The MacBook Pro product page opens with its name, price and description |

### TC-034: Verify each product has its own distinct web address
Module: Product | Story ID: DMBK-ST-006 | Priority: High | Tags: product-page, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the first product page and note its address | Samsung galaxy s6 | Address 1 noted |
| 2 | Open the second product page and note its address | Nexus 6 | Address 2 noted |
| 3 | Compare the addresses | N/A | The two addresses are different |
| 4 | Open address 1 again | Address 1 | Samsung galaxy s6 is shown, not Nexus 6 |

### TC-035: Verify the product page main content appears within 2 seconds
Module: Product | Story ID: DMBK-ST-006 | Priority: High | Tags: product-page, NonFunctional, Boundary

Precondition: The browser is set to the agreed broadband or 4G connection profile.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Clear the browser cache | N/A | Cache is empty |
| 2 | Open a product page address directly and start timing | Apple monitor 24 page | Page starts loading |
| 3 | Stop timing when name, price and Add to cart are visible | N/A | The main content is visible within 2 seconds |

## DMBK-ST-007: Handle a product that doesn't exist

Known gap (live site): unknown product addresses currently show an empty product page.

### TC-036: Verify an unknown product address shows the not available message
Module: Product | Story ID: DMBK-ST-007 | Priority: Medium | Tags: product-page, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product address with an ID that does not exist | https://www.demoblaze.com/prod.html?idp_=99999 | The page shows "Sorry, this product is not available" |

### TC-037: Verify the not available page shows no price and no Add to cart button
Module: Product | Story ID: DMBK-ST-007 | Priority: Medium | Tags: product-page, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product address with an ID that does not exist | idp_=99999 | The not available message is shown |
| 2 | Look for a price | N/A | No price is shown |
| 3 | Look for the Add to cart button | N/A | No Add to cart button is shown |

### TC-038: Verify the link on the not available page opens the home page
Module: Product | Story ID: DMBK-ST-007 | Priority: Medium | Tags: product-page, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product address with an ID that does not exist | idp_=99999 | The not available message is shown with a link back to the store |
| 2 | Select the link | N/A | The home page opens with the product grid |

### TC-039: Verify mistyped product addresses show the not available message
Module: Product | Story ID: DMBK-ST-007 | Priority: Medium | Tags: product-page, ErrorGuessing

Parameters: productId = abc, -1, 0, empty, 1.5, 1%27

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the product address with each mistyped ID | prod.html?idp_=<productId> | For every value, "Sorry, this product is not available" is shown, with no price, no Add to cart and no error page |

## DMBK-ST-008: Add a product to my cart

Known gap (live site): the confirmation is shown as a browser alert reading "Product added." rather than on the page as "Product added to cart.".

### TC-040: Verify a guest can add a product to the cart
Module: Product | Story ID: DMBK-ST-008 | Priority: High | Tags: product-page, cart, HappyPath

Precondition: The shopper is not logged in and the cart is empty.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product page | Samsung galaxy s6 | The product page opens |
| 2 | Select Add to cart | N/A | The message "Product added to cart." is shown and the shopper stays on the product page |
| 3 | Open the Cart | N/A | Samsung galaxy s6 is listed once, priced $360 |

### TC-041: Verify adding the same product twice lists it twice in the cart
Module: Product | Story ID: DMBK-ST-008 | Priority: High | Tags: product-page, cart, StateTransition

Precondition: The cart is empty.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product page and select Add to cart | Nokia lumia 1520 | "Product added to cart." is shown |
| 2 | Select Add to cart again | N/A | "Product added to cart." is shown again |
| 3 | Open the Cart | N/A | Nokia lumia 1520 is listed twice and the total is $1640 |

### TC-042: Verify a logged-in shopper can add a product to the cart
Module: Product | Story ID: DMBK-ST-008 | Priority: High | Tags: product-page, cart, HappyPath

Precondition: The registered user is logged in and their cart is empty.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product page | MacBook Pro | The product page opens |
| 2 | Select Add to cart | N/A | "Product added to cart." is shown and the shopper stays on the product page |
| 3 | Open the Cart | N/A | MacBook Pro is listed once, priced $1100 |

### TC-043: Verify a failed Add to cart shows a friendly message and keeps the cart
Module: Product | Story ID: DMBK-ST-008 | Priority: High | Tags: product-page, cart, Negative, ErrorGuessing

Precondition: The cart already contains Samsung galaxy s6.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product page | Apple monitor 24 | The product page opens |
| 2 | Switch the browser to offline mode | Browser developer tools: Offline | Network is off |
| 3 | Select Add to cart | N/A | A friendly message explains the item could not be added and what to do next |
| 4 | Switch the browser back online and open the Cart | N/A | Samsung galaxy s6 is still in the cart |

(Response time for Add to cart is covered by TC-131.)

---

# Epic DMBK-EP-003: Shopping Cart

## DMBK-ST-009: Review my cart

### TC-044: Verify the Cart menu item opens the cart page
Module: Cart | Story ID: DMBK-ST-009 | Priority: High | Tags: cart, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page | N/A | The home page loads |
| 2 | Select Cart in the top menu | N/A | The cart page opens, showing a Products list and a Total panel |

### TC-045: Verify the cart lists picture, name, price and Delete for each item
Module: Cart | Story ID: DMBK-ST-009 | Priority: High | Tags: cart, HappyPath

Precondition: The cart contains Samsung galaxy s6 and MacBook Pro.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | The Products list shows 2 rows |
| 2 | Check the Samsung galaxy s6 row | N/A | It shows a picture, the name, $360 and a Delete option |
| 3 | Check the MacBook Pro row | N/A | It shows a picture, the name, $1100 and a Delete option |

### TC-046: Verify the cart total is the sum of all item prices
Module: Cart | Story ID: DMBK-ST-009 | Priority: High | Tags: cart, HappyPath

Precondition: The cart contains Samsung galaxy s6 and MacBook Pro.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | The Total panel is shown |
| 2 | Read the total | $360 + $1100 | The total is $1460, shown in US dollars |

### TC-047: Verify the cart total counts a product added twice
Module: Cart | Story ID: DMBK-ST-009 | Priority: High | Tags: cart, DecisionTable

Precondition: The cart contains Samsung galaxy s6 twice and Apple monitor 24 once.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | 3 rows are listed |
| 2 | Read the total | $360 + $360 + $400 | The total is $1120 |

### TC-048: Verify the Total panel shows a Place Order button
Module: Cart | Story ID: DMBK-ST-009 | Priority: High | Tags: cart, HappyPath

Precondition: The cart contains at least one item.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | The Total panel is shown |
| 2 | Look in the Total panel | N/A | A Place Order button is shown |

### TC-049: Verify an empty cart shows the empty message and a total of $0
Module: Cart | Story ID: DMBK-ST-009 | Priority: High | Tags: cart, Boundary

Precondition: The cart is empty.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | The cart page opens |
| 2 | Read the Products area | N/A | It says "Your cart is empty" |
| 3 | Read the total | N/A | The total is $0 |

Known gap (live site): the live cart shows no empty message today.

## DMBK-ST-010: Remove an item

### TC-050: Verify Delete removes the selected item and keeps the others
Module: Cart | Story ID: DMBK-ST-010 | Priority: High | Tags: cart, HappyPath

Precondition: The cart contains Samsung galaxy s6, MacBook Pro and Apple monitor 24.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | 3 rows are listed |
| 2 | Select Delete on MacBook Pro | N/A | MacBook Pro is removed from the list |
| 3 | Check the remaining rows | N/A | Samsung galaxy s6 and Apple monitor 24 are still listed |

### TC-051: Verify the total updates straight away after Delete
Module: Cart | Story ID: DMBK-ST-010 | Priority: High | Tags: cart, StateTransition

Precondition: The cart contains Samsung galaxy s6 and MacBook Pro (total $1460).

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | The total is $1460 |
| 2 | Select Delete on Samsung galaxy s6 | N/A | Without reloading the page, the total changes to $1100 |

### TC-052: Verify deleting one of two identical items removes only that one
Module: Cart | Story ID: DMBK-ST-010 | Priority: High | Tags: cart, ErrorGuessing

Precondition: The cart contains Nokia lumia 1520 twice (total $1640).

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | Nokia lumia 1520 is listed twice |
| 2 | Select Delete on one of the two rows | N/A | Nokia lumia 1520 is listed once and the total is $820 |

### TC-053: Verify deleting the last item shows the empty cart state
Module: Cart | Story ID: DMBK-ST-010 | Priority: High | Tags: cart, Boundary, StateTransition

Precondition: The cart contains only Apple monitor 24.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | Apple monitor 24 is listed and the total is $400 |
| 2 | Select Delete on Apple monitor 24 | N/A | "Your cart is empty" is shown and the total is $0 |

### TC-054: Verify a deleted item stays deleted after the cart page is reloaded
Module: Cart | Story ID: DMBK-ST-010 | Priority: High | Tags: cart, StateTransition

Precondition: The cart contains Samsung galaxy s6 and MacBook Pro.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart and delete MacBook Pro | N/A | Only Samsung galaxy s6 is listed |
| 2 | Reload the cart page | N/A | Only Samsung galaxy s6 is listed and the total is $360 |

(Response time for Delete is covered by TC-131.)

## DMBK-ST-011: Keep my cart between visits

### TC-055: Verify a logged-in shopper's cart is kept after logging out and in again
Module: Cart | Story ID: DMBK-ST-011 | Priority: Medium | Tags: cart, accounts, StateTransition

Precondition: The registered user's cart is empty.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Log in | Registered user | Login succeeds |
| 2 | Add a product to the cart | MacBook Pro | The product is added |
| 3 | Log out | N/A | The shopper is logged out |
| 4 | Log in again with the same account and open the Cart | Registered user | MacBook Pro is in the cart |

### TC-056: Verify a logged-in shopper's cart is available on another device
Module: Cart | Story ID: DMBK-ST-011 | Priority: Medium | Tags: cart, accounts, StateTransition

Precondition: The registered user's cart is empty.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | In browser A, log in and add a product | Registered user; Sony vaio i5 | The product is added |
| 2 | In browser B (a different browser or device), log in with the same account | Registered user | Login succeeds |
| 3 | Open the Cart in browser B | N/A | Sony vaio i5 is in the cart |

### TC-057: Verify the account's cart is not shown after logging out
Module: Cart | Story ID: DMBK-ST-011 | Priority: Medium | Tags: cart, accounts, StateTransition

Precondition: The registered user's cart contains MacBook Pro.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Log in and open the Cart | Registered user | MacBook Pro is shown |
| 2 | Log out and open the Cart | N/A | MacBook Pro is not shown |

### TC-058: Verify two accounts keep separate carts
Module: Cart | Story ID: DMBK-ST-011 | Priority: Medium | Tags: cart, accounts, DecisionTable

Precondition: Both test accounts have empty carts.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Log in as the first user, add a product, log out | Registered user; Nexus 6 | Nexus 6 is added |
| 2 | Log in as the second user and open the Cart | Second registered user | Nexus 6 is not in this cart |
| 3 | Add a product, log out, log in as the first user and open the Cart | ASUS Full HD | Only Nexus 6 is in the first user's cart |

### TC-059: Verify a guest's cart is kept after closing and reopening the browser
Module: Cart | Story ID: DMBK-ST-011 | Priority: Medium | Tags: cart, StateTransition

Precondition: The shopper is not logged in and the cart is empty.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Add a product to the cart as a guest | Samsung galaxy s7 | The product is added |
| 2 | Close the browser completely | N/A | Browser closed |
| 3 | Open the browser, go to the store and open the Cart | N/A | Samsung galaxy s7 is in the cart |

### TC-060: Verify a guest's cart is still there after 7 days
Module: Cart | Story ID: DMBK-ST-011 | Priority: Medium | Tags: cart, Boundary

Precondition: The test can move the browser clock forward, or the team agrees another way to simulate time passing.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Add a product to the cart as a guest and note the time | HTC One M9 | The product is added |
| 2 | Move the clock forward 6 days 23 hours (just inside 7 days) and open the Cart | Clock: +6 days 23 hours | HTC One M9 is still in the cart [FIXED: TC-R-003] |
| 3 | Move the clock forward a further 1 hour, to exactly 7 days, and open the Cart | Clock: +7 days in total | HTC One M9 is still in the cart [FIXED: TC-R-003] |

---

# Epic DMBK-EP-004: Checkout and Order Confirmation

## DMBK-ST-012: Place an order

### TC-061: Verify Place Order opens the order form showing the order total
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, HappyPath

Precondition: The cart contains Samsung galaxy s6 and MacBook Pro (total $1460).

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | The total is $1460 |
| 2 | Select Place Order | N/A | An order form opens and shows the order total 1460, the same amount as the cart [FIXED: TC-R-009] |

### TC-062: Verify the order form shows every field with a visible label
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, HappyPath

Precondition: The cart contains at least one item.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart and select Place Order | N/A | The order form opens |
| 2 | Check each field | Name, Country, City, Credit card, Month, Year | All six fields are shown, each with a visible label |
| 3 | Check the buttons | N/A | Purchase and Close buttons are shown |

### TC-063: Verify an order is placed with all fields valid
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, HappyPath

Precondition: The cart contains Samsung galaxy s6.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart and select Place Order | N/A | The order form opens |
| 2 | Fill in every field | Name: Alex Morgan; Country: India; City: Chennai; Card: 4111111111111111; Month: 12; Year: next year | Values entered |
| 3 | Select Purchase | N/A | The order is placed and the confirmation is shown |

### TC-064: Verify an order is placed with only the required fields filled in
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, DecisionTable

Precondition: The cart contains Samsung galaxy s6.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart and select Place Order | N/A | The order form opens |
| 2 | Fill in only the required fields and leave Country and City empty | Name: Alex Morgan; Card: 4111111111111111; Month: 6; Year: next year | Values entered |
| 3 | Select Purchase | N/A | The order is placed and the confirmation is shown |

### TC-065: Verify Name accepts the minimum and maximum lengths
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, Boundary

Parameters: name = "Al" (2 characters), "Ann" (3), a 59-character name, a 60-character name

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter the name and valid values in the other required fields | Name: <name>; Card: 4111111111111111; Month: 12; Year: next year | Values entered |
| 3 | Select Purchase | N/A | For every value, the order is placed |

### TC-066: Verify Country and City accept up to 60 characters
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, Boundary

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter 60-character Country and City values and valid required fields | Country: 60 characters; City: 60 characters | Values entered |
| 3 | Select Purchase | N/A | The order is placed |
| 4 | Repeat with 59-character values | Country and City: 59 characters | The order is placed |

### TC-067: Verify the card number accepts 13 and 19 digits
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, Boundary

Parameters: card = 4222222222222 (13 digits), 4111111111111111 (16 digits), 6011000000000000004 (19 digits)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter the card number and valid values in the other required fields | Card: <card>; Name: Alex Morgan; Month: 12; Year: next year | Values entered |
| 3 | Select Purchase | N/A | For every value, the order is placed |

### TC-068: Verify Month accepts 1 and 12
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, Boundary

Parameters: month = 1, 12

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter the month, next year as Year, and valid Name and Card | Month: <month>; Year: next year | Values entered |
| 3 | Select Purchase | N/A | For every value, the order is placed |

### TC-069: Verify the current month and year are accepted as the expiry date
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, Boundary

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter the current month and current year with valid Name and Card | Month: current month; Year: current year | Values entered |
| 3 | Select Purchase | N/A | The order is placed |

### TC-070: Verify Close returns to the cart with nothing changed
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, StateTransition

Precondition: The cart contains Samsung galaxy s6 and MacBook Pro (total $1460).

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart and select Place Order | N/A | The order form opens |
| 2 | Enter some details | Name: Alex Morgan | Value entered |
| 3 | Select Close | N/A | The form closes and the cart is shown |
| 4 | Check the cart | N/A | Both items are still listed and the total is still $1460; no order was placed |

### TC-071: Verify the order form can be reopened after Close
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, StateTransition

Precondition: The cart contains Samsung galaxy s6.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Select Place Order, then Close | N/A | The cart is shown |
| 2 | Select Place Order again | N/A | The order form opens again with the order total |
| 3 | Fill in valid details and select Purchase | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | The order is placed [FIXED: TC-R-001] |

### TC-072: Verify Purchase pressed twice quickly places only one order
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, ErrorGuessing

Precondition: The cart contains Samsung galaxy s6.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form and fill in valid details | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | Values entered [FIXED: TC-R-001] |
| 2 | Select Purchase twice in quick succession | Double-click | One confirmation is shown with one order number |

### TC-152: Verify an order is placed for a name with an apostrophe and hyphen
Module: Checkout | Story ID: DMBK-ST-012 | Priority: High | Tags: checkout, ErrorGuessing

[ADDED: TC-R-005] Missing equivalence class: valid names that contain punctuation.

Precondition: The cart contains Samsung galaxy s6.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart and select Place Order | N/A | The order form opens |
| 2 | Enter the name and valid other required fields | Name: Mary-Jane O'Neil; Card: 4111111111111111; Month: 12; Year: next year | Values entered |
| 3 | Select Purchase | N/A | The order is placed |
| 4 | Read the name on the confirmation | N/A | It shows "Mary-Jane O'Neil" exactly as typed |

(Response time for placing an order is covered by TC-131.)

## DMBK-ST-013: Get clear errors on the order form

Known gap (live site): today the live form only checks that Name and Credit card are not empty, using a browser alert.

### TC-073: Verify the order is not placed when a required field is empty
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, Negative, DecisionTable

Parameters: emptyField = Name, Credit card, Month, Year (all other required fields valid)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Fill in all required fields except the one under test | Leave <emptyField> empty | Values entered |
| 3 | Select Purchase | N/A | The order is not placed and the form names <emptyField> as the field to fix |

### TC-074: Verify the order is not placed when Name is too short or too long
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, Boundary, Negative

Parameters: name = "A" (1 character), a 61-character name

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter the name and valid other required fields | Name: <name> | Values entered |
| 3 | Select Purchase | N/A | The order is not placed and the form names Name as the field to fix |

### TC-075: Verify the order is not placed when Country or City is longer than 60 characters
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, Boundary, Negative

Parameters: field = Country, City; value = 61 characters

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter 61 characters in the field and valid required fields | <field>: 61 characters | Values entered |
| 3 | Select Purchase | N/A | The order is not placed and the form names <field> as the field to fix |

### TC-076: Verify the order is not placed when the card number has non-digits
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, Negative, ErrorGuessing

Parameters: card = 4111abcd11111111, 4111 1111 1111 1111, 4111-1111-1111-1111, " 4111111111111111"

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter the card value and valid other required fields | Card: <card> | Values entered |
| 3 | Select Purchase | N/A | The order is not placed and the message "Please enter a valid card number." is shown |

### TC-077: Verify the order is refused for a card number with too few or too many digits
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, Boundary, Negative

Parameters: card = 411111111111 (12 digits), 41111111111111111111 (20 digits)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter the card value and valid other required fields | Card: <card> | Values entered |
| 3 | Select Purchase | N/A | The order is not placed and the form names Credit card as the field to fix |

### TC-078: Verify the order is not placed when the card number fails the card-number check
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter a 16-digit card number that fails the check, with valid other fields | Card: 4111111111111112 | Values entered |
| 3 | Select Purchase | N/A | The order is not placed and "Please enter a valid card number." is shown |

### TC-079: Verify the order is not placed when Month is out of range
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, Boundary, Negative

Parameters: month = 0, 13, -1, ab

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter the month with next year as Year and valid Name and Card | Month: <month> | Values entered |
| 3 | Select Purchase | N/A | The order is not placed and the form names Month as the field to fix |

### TC-080: Verify the order is not placed when Year is in the past
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, Boundary, Negative

Parameters: year = last year, 1999

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter the year with Month 12 and valid Name and Card | Year: <year> | Values entered |
| 3 | Select Purchase | N/A | The order is not placed and the form names Year as the field to fix |

### TC-081: Verify the order is refused when the expiry month has passed this year
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, DecisionTable, Negative

Precondition: Run in any month except January (in January this case is covered by TC-080, last year). [FIXED: TC-R-008]

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter last month with the current year, plus valid Name and Card | Month: current month minus 1; Year: current year | Values entered |
| 3 | Select Purchase | N/A | The order is not placed and the form names Year as the field to fix |

### TC-082: Verify the error message appears next to the field it refers to
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, accessibility, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Enter an invalid card number and valid other fields | Card: 4111111111111112 | Values entered |
| 3 | Select Purchase | N/A | The error message is shown on the page next to the Credit card field, not in a browser pop-up |

### TC-083: Verify what the shopper typed is kept after a validation error
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Fill in every field, with Month out of range | Name: Alex Morgan; Country: India; City: Chennai; Card: 4111111111111111; Month: 13; Year: next year | Values entered |
| 3 | Select Purchase | N/A | The order is not placed |
| 4 | Check the fields | N/A | Name, Country, City, Card and Year still hold the values typed |
| 5 | Change Month to 12 and select Purchase | Month: 12 | The order is placed |

### TC-084: Verify validation errors are announced by a screen reader
Module: Checkout | Story ID: DMBK-ST-013 | Priority: High | Tags: checkout, validation, accessibility, NonFunctional

Precondition: A screen reader (for example NVDA or VoiceOver) is running.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form with an item in the cart | N/A | The order form opens |
| 2 | Leave Name empty, fill in other fields and select Purchase | Name: empty | The screen reader announces the error that names the Name field |

## DMBK-ST-014: Don't allow empty orders

Known gap (live site): Place Order is currently enabled on an empty cart.

### TC-085: Verify Place Order is disabled while the cart is empty
Module: Checkout | Story ID: DMBK-ST-014 | Priority: High | Tags: checkout, Boundary

Precondition: The cart is empty.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | "Your cart is empty" is shown |
| 2 | Check the Place Order button | N/A | Place Order is disabled |
| 3 | Try to select Place Order | N/A | No order form opens |

### TC-086: Verify Place Order becomes enabled after one item is added
Module: Checkout | Story ID: DMBK-ST-014 | Priority: High | Tags: checkout, StateTransition

Precondition: The cart is empty.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | Place Order is disabled |
| 2 | Add one product to the cart and open the Cart again | Samsung galaxy s6 | Place Order is enabled |

### TC-087: Verify Place Order is disabled again after the last item is removed
Module: Checkout | Story ID: DMBK-ST-014 | Priority: High | Tags: checkout, StateTransition

Precondition: The cart contains only Samsung galaxy s6.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart | N/A | Place Order is enabled |
| 2 | Delete Samsung galaxy s6 | N/A | The cart is empty and Place Order is disabled |

## DMBK-ST-015: See my order confirmation

### TC-088: Verify the confirmation shows the thank-you message and order details
Module: Checkout | Story ID: DMBK-ST-015 | Priority: High | Tags: checkout, confirmation, HappyPath

Precondition: The cart contains Samsung galaxy s6 and MacBook Pro (total $1460).

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Place an order with valid details | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | The confirmation is shown |
| 2 | Read the heading | N/A | It says "Thank you for your purchase!" |
| 3 | Read the details | N/A | They show an order number, "1460 USD", the masked card, "Alex Morgan" and today's date |

### TC-089: Verify the confirmation shows only the last four digits of the card
Module: Checkout | Story ID: DMBK-ST-015 | Priority: High | Tags: checkout, confirmation, security, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Place an order with a valid card | Card: 4111111111111111 | The confirmation is shown |
| 2 | Read the card shown | N/A | It shows "**** **** **** 1111" |
| 3 | Search the confirmation for the full number | 4111111111111111 | The full card number does not appear anywhere on the page |

### TC-090: Verify the card mask works for 13-digit and 19-digit cards
Module: Checkout | Story ID: DMBK-ST-015 | Priority: High | Tags: checkout, confirmation, Boundary

Parameters: card = 4222222222222 (last four 2222), 6011000000000000004 (last four 0004)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Place an order with the card | Card: <card> | The confirmation is shown |
| 2 | Read the card shown | N/A | Only the last four digits are visible and the rest is masked |

### TC-091: Verify the confirmation date is today's date in DD/MM/YYYY format
Module: Checkout | Story ID: DMBK-ST-015 | Priority: High | Tags: checkout, confirmation, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Place an order with valid details | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | The confirmation is shown [FIXED: TC-R-001] |
| 2 | Read the date | Today, for example 24/12/2026 | The date is today's date written as DD/MM/YYYY |

### TC-092: Verify the amount paid matches the cart total
Module: Checkout | Story ID: DMBK-ST-015 | Priority: High | Tags: checkout, confirmation, DecisionTable

Parameters: cart = [Apple monitor 24] -> 400 USD; [Nokia lumia 1520, Nokia lumia 1520] -> 1640 USD; [ASUS Full HD, Sony xperia z5] -> 550 USD

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Fill the cart with the listed products | <cart> | The cart total matches the expected amount |
| 2 | Place an order with valid details | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | The confirmation shows the expected amount in USD [FIXED: TC-R-001] |

### TC-093: Verify OK on the confirmation returns to the home page
Module: Checkout | Story ID: DMBK-ST-015 | Priority: High | Tags: checkout, confirmation, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Place an order with valid details | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | The confirmation is shown [FIXED: TC-R-001] |
| 2 | Select OK | N/A | The home page is shown |

### TC-094: Verify the cart is empty after an order is placed
Module: Checkout | Story ID: DMBK-ST-015 | Priority: High | Tags: checkout, confirmation, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Place an order with valid details and select OK | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | The home page is shown [FIXED: TC-R-001] |
| 2 | Open the Cart | N/A | "Your cart is empty" is shown and the total is $0 |

### TC-095: Verify a logged-in shopper's cart stays empty after an order and re-login
Module: Checkout | Story ID: DMBK-ST-015 | Priority: High | Tags: checkout, confirmation, accounts, StateTransition

Precondition: The registered user is logged in and has an item in the cart.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Place an order with valid details and select OK | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | The home page is shown [FIXED: TC-R-001] |
| 2 | Log out, log in again and open the Cart | Registered user | The cart is empty |

### TC-096: Verify Back after the confirmation does not place a second order
Module: Checkout | Story ID: DMBK-ST-015 | Priority: High | Tags: checkout, confirmation, ErrorGuessing

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Place an order and select OK | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | The home page is shown [FIXED: TC-R-001] |
| 2 | Press the browser Back button | N/A | No new order is placed and the cart stays empty |

---

# Epic DMBK-EP-005: Customer Accounts

## DMBK-ST-016: Sign up

Known gap (live site): messages appear as browser alerts, the duplicate message reads "This user already exist.", and passwords of any length are accepted.

### TC-097: Verify Sign up opens a form with Username and Password
Module: Accounts | Story ID: DMBK-ST-016 | Priority: High | Tags: accounts, signup, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select Sign up | N/A | A sign-up form opens |
| 2 | Check the fields | N/A | Username and Password fields are shown |

### TC-098: Verify the password is hidden as it is typed
Module: Accounts | Story ID: DMBK-ST-016 | Priority: High | Tags: accounts, signup, security, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sign up form | N/A | The form is shown |
| 2 | Type a password | Password: Secret123 | Each character is shown masked (dots), never as plain text |

### TC-099: Verify a new user can sign up with an 8-character password
Module: Accounts | Story ID: DMBK-ST-016 | Priority: High | Tags: accounts, signup, HappyPath, Boundary

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sign up form | N/A | The form is shown |
| 2 | Enter a new unique username and an 8-character password | Username: qe_user_<timestamp>; Password: Abcd1234 | Values entered |
| 3 | Submit the form | N/A | "Sign up successful." is shown |

### TC-100: Verify sign up is refused when a field is empty
Module: Accounts | Story ID: DMBK-ST-016 | Priority: High | Tags: accounts, signup, Negative, DecisionTable

Parameters: (username, password) = (empty, Abcd1234), (qe_user_<timestamp>, empty), (empty, empty)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sign up form | N/A | The form is shown |
| 2 | Enter the values | <username>, <password> | Values entered |
| 3 | Submit the form | N/A | For every combination, "Please fill out Username and Password." is shown and no account is created |

### TC-101: Verify sign up is refused for a username that is already taken
Module: Accounts | Story ID: DMBK-ST-016 | Priority: High | Tags: accounts, signup, Negative

Precondition: The registered user account exists.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sign up form | N/A | The form is shown |
| 2 | Enter the existing username and a valid password | Registered username; Abcd1234 | Values entered |
| 3 | Submit the form | N/A | "This user already exists." is shown |

### TC-102: Verify sign up is refused for a password shorter than 8 characters
Module: Accounts | Story ID: DMBK-ST-016 | Priority: High | Tags: accounts, signup, Boundary, Negative

Parameters: password = Abc1234 (7 characters), A (1 character)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sign up form | N/A | The form is shown |
| 2 | Enter a new unique username and the password | Password: <password> | Values entered |
| 3 | Submit the form | N/A | "Password must be at least 8 characters." is shown and no account is created |

### TC-103: Verify a newly created account can log in
Module: Accounts | Story ID: DMBK-ST-016 | Priority: High | Tags: accounts, signup, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Sign up with a new username and valid password | qe_user_<timestamp>; Abcd1234 | "Sign up successful." is shown |
| 2 | Select Log in and enter the same details | Same username and password | Login succeeds and "Welcome qe_user_<timestamp>" is shown |

### TC-104: Verify signing up twice quickly with the same details creates one account
Module: Accounts | Story ID: DMBK-ST-016 | Priority: High | Tags: accounts, signup, ErrorGuessing

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Sign up form and enter new valid details | qe_user_<timestamp>; Abcd1234 | Values entered |
| 2 | Submit the form twice in quick succession | Double-click | Exactly one account is created: the first submission shows "Sign up successful." and any second submission shows "This user already exists." [FIXED: TC-R-002] |

### TC-105: Verify the password is never shown after sign up
Module: Accounts | Story ID: DMBK-ST-016 | Priority: High | Tags: accounts, signup, security, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Sign up with a new account | qe_user_<timestamp>; Abcd1234 | Sign up succeeds |
| 2 | Search the page and the browser console for the password | Abcd1234 | The password does not appear on the page or in the console |

## DMBK-ST-017: Log in

### TC-106: Verify Log in opens a form with Username and Password
Module: Accounts | Story ID: DMBK-ST-017 | Priority: High | Tags: accounts, login, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select Log in | N/A | A log-in form opens |
| 2 | Check the fields | N/A | Username and Password fields are shown |

### TC-107: Verify a registered user can log in
Module: Accounts | Story ID: DMBK-ST-017 | Priority: High | Tags: accounts, login, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Log in form and enter valid details | Registered user | Values entered |
| 2 | Submit the form | N/A | The form closes |
| 3 | Check the top menu | N/A | "Welcome <username>" and Log out are shown; Log in and Sign up are hidden |

### TC-108: Verify login is refused when a field is empty
Module: Accounts | Story ID: DMBK-ST-017 | Priority: High | Tags: accounts, login, Negative, DecisionTable

Parameters: (username, password) = (empty, valid password), (registered username, empty), (empty, empty)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Log in form | N/A | The form is shown |
| 2 | Enter the values and submit | <username>, <password> | For every combination, "Please fill out Username and Password." is shown and the shopper is not logged in |

### TC-109: Verify login is refused for a username that does not exist
Module: Accounts | Story ID: DMBK-ST-017 | Priority: High | Tags: accounts, login, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Log in form | N/A | The form is shown |
| 2 | Enter an unknown username and any password and submit | Username: no_such_user_<timestamp>; Abcd1234 | "User does not exist." is shown and the shopper is not logged in |

### TC-110: Verify login is refused for a wrong password
Module: Accounts | Story ID: DMBK-ST-017 | Priority: High | Tags: accounts, login, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Log in form | N/A | The form is shown |
| 2 | Enter the registered username and a wrong password and submit | Registered username; WrongPass1 | "Wrong password." is shown and the shopper is not logged in |

### TC-111: Verify a shopper can log in after a failed attempt
Module: Accounts | Story ID: DMBK-ST-017 | Priority: High | Tags: accounts, login, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Try to log in with a wrong password | Registered username; WrongPass1 | "Wrong password." is shown |
| 2 | Enter the correct password and submit | Registered user | Login succeeds and "Welcome <username>" is shown |

### TC-112: Verify the saved cart is shown after logging in
Module: Accounts | Story ID: DMBK-ST-017 | Priority: High | Tags: accounts, login, cart, StateTransition

Precondition: The registered user's account cart contains Dell i7 8gb.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Log in | Registered user | Login succeeds |
| 2 | Open the Cart | N/A | Dell i7 8gb is listed |

### TC-153: Verify login is refused for attacker-style input in the fields
Module: Accounts | Story ID: DMBK-ST-017 | Priority: High | Tags: accounts, login, security, ErrorGuessing

[ADDED: TC-R-006] Missing error-guessing case on an authentication path.

Parameters: (username, password) = (' OR '1'='1, ' OR '1'='1), (registered username, ' OR '1'='1), (<script>alert(1)</script>, Abcd1234)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Log in form | N/A | The form is shown |
| 2 | Enter the values and submit | <username>, <password> | For every combination, the shopper is not logged in, "User does not exist." or "Wrong password." is shown, and no script runs on the page |

(The secure session cookie is covered by TC-135.)

## DMBK-ST-018: Log out

### TC-113: Verify Log out ends the session and returns to the home page
Module: Accounts | Story ID: DMBK-ST-018 | Priority: High | Tags: accounts, logout, HappyPath

Precondition: The registered user is logged in.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open a product page | Nexus 6 | The product page is shown |
| 2 | Select Log out | N/A | The home page is shown |
| 3 | Check the top menu | N/A | Log in and Sign up are shown; "Welcome <username>" and Log out are hidden |

### TC-114: Verify the account's cart is not shown after logging out
Module: Accounts | Story ID: DMBK-ST-018 | Priority: High | Tags: accounts, logout, cart, StateTransition

Precondition: The registered user is logged in and has MacBook air in the cart.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Select Log out | N/A | The shopper is logged out |
| 2 | Open the Cart | N/A | MacBook air is not shown |

### TC-115: Verify Back after logging out does not restore the session
Module: Accounts | Story ID: DMBK-ST-018 | Priority: High | Tags: accounts, logout, security, StateTransition

Precondition: The registered user is logged in.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart, then select Log out | N/A | The home page is shown, logged out |
| 2 | Press the browser Back button | N/A | The previous page is shown logged out: no "Welcome <username>" and no account cart |

### TC-116: Verify reloading the page after logging out keeps the shopper logged out
Module: Accounts | Story ID: DMBK-ST-018 | Priority: High | Tags: accounts, logout, StateTransition

Precondition: The registered user is logged in.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Select Log out | N/A | The shopper is logged out |
| 2 | Reload the page | N/A | Log in and Sign up are still shown |

### TC-117: Verify logging out in one tab logs the shopper out in other tabs
Module: Accounts | Story ID: DMBK-ST-018 | Priority: High | Tags: accounts, logout, ErrorGuessing

Precondition: The registered user is logged in, with the store open in two tabs.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | In tab 1, select Log out | N/A | Tab 1 is logged out |
| 2 | In tab 2, reload the page | N/A | Tab 2 is also logged out |

---

# Epic DMBK-EP-006: Company Information and Contact

## DMBK-ST-019: Contact the store

Known gap (live site): the live form sends any input and confirms with a browser alert.

### TC-118: Verify Contact opens the New message form with three fields
Module: Contact | Story ID: DMBK-ST-019 | Priority: High | Tags: contact, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select Contact | N/A | A form titled "New message" opens |
| 2 | Check the fields | N/A | Contact Email, Contact Name and Message fields are shown, with a Send message button |

### TC-119: Verify a message is sent with valid details
Module: Contact | Story ID: DMBK-ST-019 | Priority: High | Tags: contact, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Contact form | N/A | The form is shown |
| 2 | Fill in all fields | Email: alex.morgan@example.com; Name: Alex Morgan; Message: Is the MacBook Pro in stock? | Values entered |
| 3 | Select Send message | N/A | "Thanks for the message!!" is shown |
| 4 | Check the customer service inbox | N/A | The message has arrived with the email, name and message text |

### TC-120: Verify an invalid email address is refused
Module: Contact | Story ID: DMBK-ST-019 | Priority: High | Tags: contact, validation, Negative, ErrorGuessing

Parameters: email = empty, plainaddress, alex@, @example.com, alex@example, alex@@example.com, "alex @example.com"

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Contact form | N/A | The form is shown |
| 2 | Enter the email with a valid name and message | Email: <email> | Values entered |
| 3 | Select Send message | N/A | For every value, the message is not sent and the form says the email needs fixing |

### TC-121: Verify an empty message is refused
Module: Contact | Story ID: DMBK-ST-019 | Priority: High | Tags: contact, validation, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Contact form | N/A | The form is shown |
| 2 | Enter a valid email and name and leave Message empty | Email: alex.morgan@example.com; Name: Alex Morgan | Values entered |
| 3 | Select Send message | N/A | The message is not sent and the form says Message must not be empty |

### TC-122: Verify valid email formats are accepted
Module: Contact | Story ID: DMBK-ST-019 | Priority: High | Tags: contact, validation, HappyPath

Parameters: email = a.b@example.com, alex+shop@example.co.uk, ALEX@EXAMPLE.COM

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Contact form | N/A | The form is shown |
| 2 | Enter the email with a valid name and message and send | Email: <email> | For every value, "Thanks for the message!!" is shown |

## DMBK-ST-020: Learn about the store

### TC-123: Verify About us opens the company video
Module: About us | Story ID: DMBK-ST-020 | Priority: Medium | Tags: about-us, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and select About us | N/A | A window opens with the company video |
| 2 | Play the video | N/A | The video plays |

### TC-124: Verify the video has all the required controls
Module: About us | Story ID: DMBK-ST-020 | Priority: Medium | Tags: about-us, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open About us | N/A | The video is shown |
| 2 | Use play/pause | N/A | The video plays and pauses |
| 3 | Use the volume control | N/A | The volume changes |
| 4 | Drag the progress bar | N/A | The video jumps to the chosen point |
| 5 | Use picture-in-picture | N/A | The video plays in a floating window |
| 6 | Use fullscreen | N/A | The video fills the screen, and exiting returns to the window |

### TC-125: Verify closing the video window stops the video
Module: About us | Story ID: DMBK-ST-020 | Priority: Medium | Tags: about-us, StateTransition

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open About us and play the video | N/A | The video plays with sound |
| 2 | Close the video window | N/A | The window closes and the video and sound stop |
| 3 | Open About us again | N/A | The video is not playing until play is selected |

### TC-126: Verify the video controls can be operated with the keyboard
Module: About us | Story ID: DMBK-ST-020 | Priority: Medium | Tags: about-us, accessibility, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open About us using the keyboard | Tab, Enter | The video window opens |
| 2 | Tab to each control and operate it | Tab, Enter, Space, arrow keys | Play/pause, volume, progress, picture-in-picture and fullscreen all work from the keyboard |
| 3 | Close the window from the keyboard | Tab to Close, Enter | The window closes and the video stops |

## DMBK-ST-021: Find store details

### TC-127: Verify the footer shows the About Us statement and Get in Touch details
Module: Footer | Story ID: DMBK-ST-021 | Priority: High | Tags: footer, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and scroll to the footer | N/A | The footer is shown |
| 2 | Read the About Us section | N/A | An "About Us" statement is shown |
| 3 | Read the Get in Touch section | N/A | It shows Address: 2390 El Camino Real; Phone: +440 123456; Email: demo@blazemeter.com |

### TC-128: Verify the footer ends with the copyright text
Module: Footer | Story ID: DMBK-ST-021 | Priority: High | Tags: footer, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home page and scroll to the very bottom | N/A | The footer is shown |
| 2 | Read the last line | N/A | It reads "Copyright (c) Product Store" (the copyright symbol, then "Product Store") |

### TC-129: Verify the footer is shown on every page
Module: Footer | Story ID: DMBK-ST-021 | Priority: High | Tags: footer, HappyPath

Parameters: page = home page, Phones category, product page (Samsung galaxy s6), cart page

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the page and scroll to the bottom | <page> | For every page, the footer shows the About Us statement, the Get in Touch details and "Copyright (c) Product Store" (the copyright symbol, then "Product Store") |

---

# Epic DMBK-EP-007: Non-Functional Quality

## DMBK-ST-022: Fast pages and actions

### TC-130: Verify every page shows its main content within 2 seconds
Module: NFR | Story ID: DMBK-ST-022 | Priority: High | Tags: nfr, performance, NonFunctional, Boundary

Precondition: The browser is set to the agreed broadband or 4G connection profile and the cache is cleared before each page.

Parameters: page = home page, product page, cart page (with 2 items)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the page and measure the time until its main content is visible | <page> | For every page, the main content is visible within 2 seconds |
| 2 | Repeat 5 times per page | N/A | Every run is within 2 seconds |

### TC-131: Verify cart and order actions respond within 1 second
Module: NFR | Story ID: DMBK-ST-022 | Priority: High | Tags: nfr, performance, NonFunctional, Boundary

Precondition: The browser is set to the agreed connection profile.

Parameters: action = Add to cart (product page), Delete (cart page), Purchase (order form with valid details)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Perform the action and measure the time until the result is shown | <action> | For every action, the result (confirmation, updated cart or order confirmation) is shown within 1 second |
| 2 | Repeat 5 times per action | N/A | Every run is within 1 second |

### TC-132: Verify a guest can go from home page to order confirmation in under 2 minutes
Module: NFR | Story ID: DMBK-ST-022 | Priority: High | Tags: nfr, performance, HappyPath

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Start a timer and open the home page | N/A | The home page is shown |
| 2 | Select Phones, open a phone and add it to the cart | Samsung galaxy s6 | The product is added |
| 3 | Open the Cart, place the order with valid details | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | The confirmation is shown [FIXED: TC-R-001] |
| 4 | Stop the timer | N/A | The journey took under 2 minutes |

## DMBK-ST-023: Keep my account and card details safe

### TC-133: Verify plain HTTP requests are redirected to HTTPS
Module: NFR | Story ID: DMBK-ST-023 | Priority: High | Tags: nfr, security, Negative

Parameters: address = http://www.demoblaze.com, http://www.demoblaze.com/cart.html, http://www.demoblaze.com/prod.html?idp_=1

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the plain HTTP address | <address> | For every address, the browser is redirected to the same page over HTTPS |

### TC-134: Verify every page and resource is loaded over HTTPS
Module: NFR | Story ID: DMBK-ST-023 | Priority: High | Tags: nfr, security, NonFunctional

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the home, product, cart and order pages with the browser network panel open | N/A | All pages load |
| 2 | Review every request | N/A | Every request (pages, scripts, images, API calls) uses HTTPS and the browser reports no mixed content |

### TC-135: Verify the login session cookie is secure and cannot be read by page scripts
Module: NFR | Story ID: DMBK-ST-023 | Priority: High | Tags: nfr, security, accounts, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Log in | Registered user | Login succeeds |
| 2 | Inspect the session cookie in the browser developer tools | N/A | The cookie has the Secure and HttpOnly flags |
| 3 | In the browser console, read document.cookie | N/A | The session cookie value is not returned |

Known gap (live site): the live session token is stored in a cookie readable by scripts.

### TC-136: Verify the password is never shown or sent back by the store
Module: NFR | Story ID: DMBK-ST-023 | Priority: High | Tags: nfr, security, accounts, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | With the network panel open, sign up and log in | qe_user_<timestamp>; Abcd1234 | Both succeed |
| 2 | Search every response and the page for the password | Abcd1234 | The password never appears in a response, on the page or in the console |

### TC-137: Verify passwords are stored only in hashed form
Module: NFR | Story ID: DMBK-ST-023 | Priority: High | Tags: nfr, security, accounts, NonFunctional

Precondition: Read access to the user store or a developer who can query it, and to the application logs.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Sign up with a known password | qe_user_<timestamp>; Abcd1234 | Sign up succeeds |
| 2 | Look up the stored record for the user | N/A | The stored value is a hash, not "Abcd1234" or a reversible encoding of it |
| 3 | Search the application logs for the password | Abcd1234 | The password does not appear in the logs |

### TC-138: Verify the full card number is never displayed after entry
Module: NFR | Story ID: DMBK-ST-023 | Priority: High | Tags: nfr, security, checkout, Negative

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Place an order with a valid card | 4111111111111111 | The confirmation is shown |
| 2 | Check the confirmation, the cart and the home page | N/A | The full card number is not shown anywhere |
| 3 | Search network responses after Purchase | 4111111111111111 | No response returns the full card number |

### TC-139: Verify card numbers are not stored in plain text
Module: NFR | Story ID: DMBK-ST-023 | Priority: High | Tags: nfr, security, checkout, NonFunctional

Precondition: Read access to the order store or a developer who can query it, and to the application logs.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Place an order with a known card | 4111111111111111 | The order is placed |
| 2 | Look up the stored order | N/A | The full card number is not stored in plain text |
| 3 | Search the application logs for the card number | 4111111111111111 | The full card number does not appear in the logs |

## DMBK-ST-024: Use the store with assistive technology and keyboard

### TC-140: Verify every page passes an automated WCAG 2.2 AA scan
Module: NFR | Story ID: DMBK-ST-024 | Priority: High | Tags: nfr, accessibility, NonFunctional

Parameters: page = home page, product page, cart page, order form, sign-up form, log-in form, contact form, About us window

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the page and run an automated WCAG 2.2 AA scan (for example axe) | <page> | For every page, the scan reports no WCAG 2.2 AA violations |

### TC-141: Verify every form field has a visible label linked to it
Module: NFR | Story ID: DMBK-ST-024 | Priority: High | Tags: nfr, accessibility, Negative

Parameters: form = Sign up, Log in, Contact, Order

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the form | <form> | The form is shown |
| 2 | Check each field | N/A | Each field has a visible label |
| 3 | Select each label | N/A | Selecting a label puts focus in its field (the label is linked) |

### TC-142: Verify messages are shown next to their subject and announced by a screen reader
Module: NFR | Story ID: DMBK-ST-024 | Priority: High | Tags: nfr, accessibility, NonFunctional

Precondition: A screen reader is running.

Parameters: trigger = add to cart, empty log-in submit, wrong password, invalid contact email

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Cause the message | <trigger> | The message is shown on the page next to what it refers to, not in a browser pop-up |
| 2 | Listen to the screen reader | N/A | The message is announced without the shopper moving focus |

### TC-143: Verify every main journey can be completed with the keyboard alone
Module: NFR | Story ID: DMBK-ST-024 | Priority: High | Tags: nfr, accessibility, HappyPath

Parameters: journey = browse by category, add to cart, checkout, sign up, log in, contact

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Put the mouse away and complete the journey with Tab, Shift+Tab, Enter, Space and arrow keys | <journey> | For every journey, every step can be completed, focus is always visible and never trapped |

## DMBK-ST-025: Use the store on my browser and device

### TC-144: Verify the main journeys work in the latest two versions of each browser
Module: NFR | Story ID: DMBK-ST-025 | Priority: High | Tags: nfr, compatibility, NonFunctional

Parameters: browser = Chrome (latest, latest-1), Edge (latest, latest-1), Firefox (latest, latest-1), Safari (latest, latest-1)

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | In the browser, browse by category and open a product | <browser> | Works as in TC-015 and TC-031 |
| 2 | Add to cart, review the cart and place an order | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | Works as in TC-040, TC-046 and TC-088 [FIXED: TC-R-001] |
| 3 | Sign up, log in, log out and send a contact message | Test account | Works as in TC-099, TC-107, TC-113 and TC-119 |

### TC-145: Verify the store is usable at 360 px width without horizontal scrolling
Module: NFR | Story ID: DMBK-ST-025 | Priority: High | Tags: nfr, compatibility, Boundary

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Set the browser window to 360 px wide | 360 px | Window resized |
| 2 | Use the menu, product grid, a product page, the cart and the order form | N/A | Each is usable and no page needs horizontal scrolling |

### TC-146: Verify the layout is usable from mobile to desktop widths
Module: NFR | Story ID: DMBK-ST-025 | Priority: High | Tags: nfr, compatibility, Boundary

Parameters: width = 360 px, 768 px, 1280 px, 1920 px

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Set the window width and open the home, product, cart and order pages | <width> | For every width, all content and controls are visible and usable, with nothing overlapping or cut off |

## DMBK-ST-026: Recover gracefully from failures

### TC-147: Verify a failed Delete shows a friendly message and keeps the cart
Module: NFR | Story ID: DMBK-ST-026 | Priority: High | Tags: nfr, reliability, Negative, ErrorGuessing

Precondition: The cart contains Samsung galaxy s6 and MacBook Pro.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the Cart and switch the browser to offline | Offline | Network is off |
| 2 | Select Delete on MacBook Pro | N/A | A friendly message says what happened and what to do next |
| 3 | Go back online and reload the Cart | N/A | Both items are still listed |

### TC-148: Verify a failed Purchase shows a friendly message and keeps the cart
Module: NFR | Story ID: DMBK-ST-026 | Priority: High | Tags: nfr, reliability, Negative, ErrorGuessing

Precondition: The cart contains Samsung galaxy s6.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Open the order form and fill in valid details | Name: Alex Morgan; Card: 4111111111111111; Month: 12; Year: next year | Values entered [FIXED: TC-R-001] |
| 2 | Switch the browser to offline and select Purchase | Offline | A friendly message says the order was not placed and what to do next |
| 3 | Go back online and open the Cart | N/A | Samsung galaxy s6 is still in the cart |

(A failed Add to cart is covered by TC-043.)

### TC-149: Verify the store is available at least 99.5% of each month
Module: NFR | Story ID: DMBK-ST-026 | Priority: High | Tags: nfr, reliability, NonFunctional

Precondition: An uptime monitor checks the home page at least every minute.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | At month end, read the monitor's availability figure | One calendar month | Availability is 99.5% or higher (no more than about 3 hours 39 minutes of downtime in a 30-day month) |

## DMBK-ST-027: Stable identifiers for automated testing

Known gap (live site): the three category links share the ID "itemc".

### TC-150: Verify key elements have a stable, unique identifier
Module: NFR | Story ID: DMBK-ST-027 | Priority: High | Tags: nfr, testability, Negative

Parameters: element = top menu items, category links, product cards, Add to cart, cart rows, Delete, Place Order, every form field and button, confirmation messages

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Inspect the element in the browser developer tools | <element> | The element has an identifier meant for testing |
| 2 | Search the page for that identifier | N/A | Exactly one element on the page has it |

### TC-151: Verify identifiers do not change between releases
Module: NFR | Story ID: DMBK-ST-027 | Priority: High | Tags: nfr, testability, StateTransition

Precondition: A list of identifiers recorded from the previous release.

| Step | Action | Test Data | Expected Result |
|---|---|---|---|
| 1 | Record the identifiers of all key elements in the new release | N/A | List recorded |
| 2 | Compare with the previous release | Previous list | Every identifier is unchanged, except for elements that were removed |
