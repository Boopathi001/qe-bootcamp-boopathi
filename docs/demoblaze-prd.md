# Product Requirements Document: PRODUCT STORE (Demoblaze)

| | |
|---|---|
| **Product** | PRODUCT STORE, an online electronics store |
| **Product owner** | *(name)* |
| **Version** | 1.0 |
| **Status** | Draft for review |
| **Audience** | Design, engineering, QA and business stakeholders |
| **Last updated** | 23 December 2026 |

---

## 1. Summary

PRODUCT STORE is a simple online shop where people can browse and buy phones,
laptops and monitors. The first release focuses on the shortest path from
"I'm looking for a device" to "I've placed my order". The shopper browses by
category, checks a product's details, adds it to a cart and checks out in one
short form, with or without an account.

---

## 2. Problem and opportunity

Shoppers who already know roughly what they want (a new phone, a work laptop,
a second monitor) often abandon bigger electronics sites. Those sites push
them through long menus, compulsory account creation and multi-page
checkouts.

PRODUCT STORE offers a small catalogue that is easy to browse, a guest
checkout, and a purchase that takes a couple of minutes. A small catalogue
also lets the business launch quickly and learn what customers want before
investing in search, recommendations or fulfilment integrations.

---

## 3. Goals and success metrics

| Goal | Metric | Target for launch + 3 months |
|---|---|---|
| Make buying fast | Median time from home page to order confirmation | Under 2 minutes |
| Turn visits into orders | Visitors who place an order | 3% or more |
| Keep checkout simple | Shoppers who open checkout and complete it | 70% or more |
| Bring shoppers back | Orders placed by registered shoppers | 25% of orders |
| Stay reachable | Contact messages answered within 1 business day | 95% |

### Non-goals for release 1
- Real payment processing (release 1 records orders and confirms them; a
  payment provider follows in a later release).
- Search, sorting and product filtering beyond category.
- Order history, account settings and password reset.
- Stock levels, product variants (colour, storage), reviews and wishlists.
- Shipping options, tax calculation and delivery tracking.

---

## 4. Target users

| Persona | Who they are | What they need |
|---|---|---|
| **Quick buyer (guest)** | Knows the device they want and wants it ordered with no fuss. | Find the product fast, check out without an account. |
| **Returning customer** | Buys from the store now and again, sometimes over several visits. | An account that remembers their cart, and a clear sign that they're logged in. |
| **Curious visitor** | Not ready to buy; wants to know who the store is or ask a question. | Company information and an easy way to get in touch. |

---

## 5. Scope of release 1

| Area | Included |
|---|---|
| Storefront | Home page with promotional carousel, category menu, product grid with pages |
| Catalogue | 15 launch products in three categories |
| Product page | Image, name, price, description, Add to cart |
| Cart | List of items, remove items, running total |
| Checkout | One-step order form and order confirmation |
| Accounts | Sign up, log in, log out, cart saved to the account |
| Company | Contact form, About us video, store details in the footer |

---

## 6. User journeys

**Journey 1: Guest buys a phone**
1. Opens the store and selects **Phones**.
2. Opens a phone's page, reads the details and selects **Add to cart**.
3. Opens the **Cart**, checks the item and total, selects **Place Order**.
4. Enters their name and card details and selects **Purchase**.
5. Sees a confirmation with an order number and returns to the store.

**Journey 2: Returning customer continues shopping**
1. Logs in and sees "Welcome *name*" in the menu.
2. Adds a laptop to the cart and leaves.
3. Comes back later, logs in, and finds the laptop still in the cart.
4. Checks out.

**Journey 3: Visitor gets in touch**
1. Selects **Contact**, enters their email, name and message, and sends it.
2. Sees a thank-you message.

---

## 7. User stories and acceptance criteria

Priorities: **Must** (needed for launch), **Should** (strongly wanted for
launch), **Could** (if time allows).

### 7.1 Storefront and browsing

**US-01: See the store when I arrive** (Must)
*As a shopper, I want the home page to show me what the store sells, so that I
can start browsing straight away.*
- The browser tab title is **STORE**.
- The page shows a top menu, a promotional carousel, a category menu, a grid
  of products and a footer.
- The **PRODUCT STORE** logo and **Home** always take me back to the home page.

**US-02: See promotions** (Could)
*As a shopper, I want to see featured products at the top of the home page, so
that I notice what's new.*
- The carousel has three slides, moves to the next slide automatically, and has
  previous/next arrows and slide indicators.

**US-03: Browse by category** (Must)
*As a shopper, I want to browse by type of device, so that I only see
products I'm interested in.*
- A menu headed **CATEGORIES** lists **Phones**, **Laptops** and **Monitors**,
  in that order.
- Selecting a category shows only that category's products, without reloading
  the page.
- Selecting **Home** or the logo shows all products again.

**US-04: Scan products quickly** (Must)
*As a shopper, I want each product in the grid to show the key facts, so that I
can compare products without opening each one.*
- Each product shows its image, name, price in US dollars (for example
  **$360**) and a short description.
- Selecting either the image or the name opens the product page.

**US-05: Move between pages of products** (Must)
*As a shopper, I want the catalogue split into pages, so that the grid stays
easy to scan.*
- The grid shows up to 9 products per page.
- **Next** appears only when there is a later page, and **Previous** only when
  there is an earlier page.
- If a category fits on one page, no paging controls are shown.

### 7.2 Product page

**US-06: View product details** (Must)
*As a shopper, I want a page for each product, so that I can decide whether to
buy it.*
- The page shows a large image, the product name, the price with the note
  "*includes tax", a **Product description** section and an **Add to cart**
  button.
- Each product page has its own web address, so it can be bookmarked and
  shared.

**US-07: Handle a product that doesn't exist** (Should)
*As a shopper who follows an old or mistyped link, I want to be told the
product isn't available, so that I'm not confused.*
- The page shows "Sorry, this product is not available" and a link back to
  the store.
- No price or Add to cart button is shown.

**US-08: Add a product to my cart** (Must)
*As a shopper, I want to add a product to my cart, so that I can buy it.*
- Selecting **Add to cart** adds one unit of the product to my cart.
- I see the confirmation message "Product added to cart." and stay on the
  product page.
- Selecting **Add to cart** again adds another unit.
- It works the same whether or not I'm logged in.

### 7.3 Cart

**US-09: Review my cart** (Must)
*As a shopper, I want to see everything in my cart, so that I can check it
before paying.*
- The cart page shows a **Products** list with each item's picture, name,
  price and a **Delete** option.
- A **Total** panel shows the total price in US dollars and a **Place Order**
  button.
- An empty cart says "Your cart is empty" and shows a total of **$0**.

**US-10: Remove an item** (Must)
*As a shopper, I want to remove items I no longer want, so that I only pay for
what I need.*
- Selecting **Delete** removes that item from the cart.
- The total updates straight away.

**US-11: Keep my cart between visits** (Should)
*As a returning customer, I want my cart saved to my account, so that I can
finish my order later or on another device.*
- Items I add while logged in are still in my cart the next time I log in.
- When I log out, my account's cart is no longer shown on that device.
- A guest's cart is kept on their device for at least 7 days.

### 7.4 Checkout

**US-12: Place an order** (Must)
*As a shopper, I want to check out in one short form, so that buying is
quick.*
- **Place Order** opens an order form showing the order total and these
  fields:

  | Field | Required | Rules |
  |---|---|---|
  | Name | Yes | 2–60 characters |
  | Country | No | Up to 60 characters |
  | City | No | Up to 60 characters |
  | Credit card | Yes | Digits only, 13–19 digits, must pass the standard card-number check |
  | Month | Yes | 1–12 |
  | Year | Yes | This year or later; the month and year together must not be in the past |

- The form has **Purchase** and **Close** buttons. **Close** returns me to
  the cart with nothing changed.

**US-13: Get clear errors on the order form** (Must)
*As a shopper, I want to know exactly what to fix when the form is wrong, so
that I can complete my order.*
- If a required field is missing or invalid, the order is not placed and the
  form names the field to fix, for example "Please enter a valid card
  number."
- What I've already typed is kept.

**US-14: Don't allow empty orders** (Must)
*As the business, I don't want orders with nothing in them.*
- **Place Order** is disabled while the cart is empty.

**US-15: See my order confirmation** (Must)
*As a shopper, I want confirmation that my order went through, so that I know
I've bought it.*
- After **Purchase**, I see "Thank you for your purchase!" with:
  - the order number;
  - the amount paid, for example "1460 USD";
  - the card used, showing only the last four digits, for example
    "**** **** **** 1111";
  - my name;
  - today's date (DD/MM/YYYY).
- Selecting **OK** returns me to the home page.
- My cart is empty after the order is placed.

### 7.5 Accounts

**US-16: Sign up** (Must)
*As a shopper, I want to create an account, so that the store remembers my
cart.*
- **Sign up** opens a form with **Username** and **Password** (hidden as I
  type).
- Messages:

  | Situation | Message |
  |---|---|
  | A field is empty | "Please fill out Username and Password." |
  | Username already taken | "This user already exists." |
  | Password too short | "Password must be at least 8 characters." |
  | Success | "Sign up successful." |

- After signing up I can log in with the new account.

**US-17: Log in** (Must)
*As a returning customer, I want to log in, so that I can see my saved cart.*
- **Log in** opens a form with **Username** and **Password**.
- Messages:

  | Situation | Message |
  |---|---|
  | A field is empty | "Please fill out Username and Password." |
  | Unknown username | "User does not exist." |
  | Wrong password | "Wrong password." |

- After logging in, the menu shows "Welcome *username*" and **Log out**, and
  hides **Log in** and **Sign up**.

**US-18: Log out** (Must)
*As a customer on a shared computer, I want to log out, so that nobody else
can use my account.*
- **Log out** ends my session, returns me to the home page and shows **Log
  in** and **Sign up** again.

### 7.6 Company information

**US-19: Contact the store** (Must)
*As a visitor, I want to send the store a message, so that I can ask a
question before buying.*
- **Contact** opens a "New message" form with **Contact Email**, **Contact
  Name** and **Message**.
- Email must be a valid address and Message must not be empty; otherwise the
  form says what to fix.
- On **Send message**, the message is delivered to the customer service inbox
  and I see "Thanks for the message!!".

**US-20: Learn about the store** (Should)
*As a visitor, I want to know who runs the store, so that I can trust it.*
- **About us** opens a short company video with play/pause, volume, progress,
  picture-in-picture and fullscreen controls.
- Closing the video window stops the video.

**US-21: Find store details** (Must)
*As a visitor, I want the store's contact details on every page, so that I can
reach it another way.*
- The footer shows an "About Us" statement and "Get in Touch" details:
  - Address: 2390 El Camino Real
  - Phone: +440 123456
  - Email: demo@blazemeter.com
- The footer ends with "Copyright © Product Store".

---

## 8. Launch catalogue

| # | Product | Category | Price (USD) |
|---|---|---|---|
| 1 | Samsung galaxy s6 | Phones | 360 |
| 2 | Nokia lumia 1520 | Phones | 820 |
| 3 | Nexus 6 | Phones | 650 |
| 4 | Samsung galaxy s7 | Phones | 800 |
| 5 | Iphone 6 32gb | Phones | 790 |
| 6 | Sony xperia z5 | Phones | 320 |
| 7 | HTC One M9 | Phones | 700 |
| 8 | Sony vaio i5 | Laptops | 790 |
| 9 | Sony vaio i7 | Laptops | 790 |
| 10 | Apple monitor 24 | Monitors | 400 |
| 11 | MacBook air | Laptops | 700 |
| 12 | Dell i7 8gb | Laptops | 700 |
| 13 | 2017 Dell 15.6 Inch | Laptops | 700 |
| 14 | ASUS Full HD | Monitors | 230 |
| 15 | MacBook Pro | Laptops | 1100 |

Each product needs an image, a name, a price and a description of 1–3
sentences. Prices include tax. The catalogue team owns this content and checks
that each description matches its product.

---

## 9. Non-functional requirements

**Performance**
- Pages show their main content within 2 seconds on a typical home broadband
  or 4G connection.
- Adding to the cart, removing an item and placing an order respond within 1
  second.

**Security and privacy**
- The whole site runs over HTTPS.
- Passwords are stored only in hashed form and are never shown or logged.
- The login session is kept in a secure cookie that page scripts cannot read.
- Full card numbers are never displayed after entry and never stored in
  plain text.
- Personal data is handled according to the store's privacy policy.

**Accessibility**
- Meets WCAG 2.2 level AA.
- Every form field has a visible label that is linked to the field.
- Messages are shown on the page, next to what they refer to, and are
  announced by screen readers.
- Everything can be done with the keyboard alone.

**Compatibility**
- Works in the latest two versions of Chrome, Edge, Firefox and Safari.
- Usable on screens from 360 px (mobile) to desktop width.

**Reliability**
- 99.5% availability per month.
- A failed request (for example, the network drops while adding to the cart)
  shows a friendly message and never loses items already in the cart.

**Testability**
- Key elements have stable, unique identifiers so that automated tests are
  reliable.

---

## 10. Content and tone

- Friendly, short and plain. Say what happened and what to do next.
- Prices are always shown in US dollars with a "$" sign.
- Button labels are verbs: **Add to cart**, **Place Order**, **Purchase**,
  **Send message**.

---

## 11. Release plan

| Release | Contents |
|---|---|
| **Release 1 (launch)** | Everything in this document marked Must and Should |
| **Release 2** | Real card payments through a payment provider; quantity controls in the cart; merging a guest's cart into their account at login |
| **Release 3** | Order history; search and sorting; password reset |

---

## 12. Assumptions, dependencies and risks

**Assumptions**
- Release 1 records orders and confirms them to the shopper. Payment is taken
  by the operations team until the payment provider is integrated in
  release 2.
- The launch catalogue is small enough that category browsing alone is enough
  to find a product.

**Dependencies**
- A back-end service for the catalogue, carts, accounts and orders.
- Video hosting for the About us video.
- A customer service inbox for contact messages.

**Risks**

| Risk | Impact | Mitigation |
|---|---|---|
| Recording card details without a payment provider | Data protection exposure | Mask card numbers, keep stored card data to a minimum, and prioritise the payment provider in release 2 |
| Shoppers expect search | Lower conversion | Keep the catalogue small at launch; plan search for release 3 |
| Lost carts when moving from guest to account | Frustration and abandoned carts | Merge carts at login in release 2 |

---

## 13. Open questions

1. Should Country and City become required once shipping is introduced?
2. How long should a logged-in session last before the shopper must log in
   again?
3. Should the shopper be logged in automatically after signing up?
4. Do we need an order confirmation email in release 1, or is the on-screen
   confirmation enough?

---

## 14. Glossary

| Term | Meaning |
|---|---|
| Guest | A shopper who is not logged in |
| Cart | The list of products a shopper intends to buy |
| Order | A completed purchase with an order number |
| Category | A group of products: Phones, Laptops or Monitors |
