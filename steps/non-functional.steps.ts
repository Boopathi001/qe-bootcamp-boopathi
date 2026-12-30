import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { Given, Then, When } from '@cucumber/cucumber';
import type { Browser, Locator, Page, Response } from '@playwright/test';
import type { OrderDetails } from '../pages/OrderModal';
import { uniqueUsername } from '../utils/api';
import { product, productsIn } from '../utils/catalogue';
import { browserLaunch, config, type BrowserName } from '../utils/config';
import { expect } from '../utils/expect';
import { hasVisibleFocus, tabTo } from '../utils/keyboard';
import type { CustomWorld } from './world';

const VALID_ORDER: OrderDetails = {
  name: 'Alex Morgan',
  card: '4111111111111111',
  month: '12',
  year: String(new Date().getFullYear() + 1),
};

const BASELINE_FILE = path.resolve(__dirname, '..', 'testdata', 'identifiers-baseline.json');

function pending(): 'pending' {
  return 'pending';
}

// ---------- Timing ----------

Given('the page under test is the {word} page', function (this: CustomWorld, page: string) {
  this.vars.pageUnderTest = page;
});

Given('the page under test is the cart page \\(with {int} items)', async function (this: CustomWorld, count: number) {
  this.vars.pageUnderTest = 'cart';
  const names = ['Samsung galaxy s6', 'Nokia lumia 1520', 'Nexus 6'].slice(0, count);
  for (const name of names) await this.addToCartViaUi(name);
  this.vars.cartItems = count;
});

When(
  'I open the page under test {int} times with an empty cache, timing until its main content is visible',
  async function (this: CustomWorld, runs: number) {
    const kind = this.vars.pageUnderTest as string;
    const cookies = await this.page.context().cookies();
    const times: number[] = [];
    for (let i = 0; i < runs; i++) {
      // A new context has an empty cache; the cookies keep the same guest and cart.
      const context = await this.newContext();
      await context.addCookies(cookies);
      const page = await context.newPage();
      const start = Date.now();
      if (kind === 'home') {
        await page.goto('/', { waitUntil: 'commit' });
        await page.locator('#tbodyid .card').first().waitFor({ state: 'visible' });
      } else if (kind === 'product') {
        await page.goto(`/prod.html?idp_=${product('Apple monitor 24').id}`, { waitUntil: 'commit' });
        await page.locator('#tbodyid h2.name').waitFor({ state: 'visible' });
        await page.locator('#tbodyid h3.price-container').waitFor({ state: 'visible' });
        await page.locator('#tbodyid a.btn-success').waitFor({ state: 'visible' });
      } else {
        await page.goto('/cart.html', { waitUntil: 'commit' });
        await page.waitForFunction((n) => document.querySelectorAll('#tbodyid tr').length >= n, (this.vars.cartItems as number) ?? 1);
        await page.locator('#totalp').filter({ hasText: /\d/ }).waitFor({ state: 'visible' });
      }
      times.push(Date.now() - start);
      await context.close();
    }
    this.vars.runs = times;
    this.attach(`${kind} page: main content visible after ${times.join(', ')} ms`, 'text/plain');
  },
);

Then('every run showed the main content within {int} seconds', function (this: CustomWorld, seconds: number) {
  const runs = this.vars.runs as number[];
  expect(runs.filter((ms) => ms > seconds * 1000), `Runs (ms): ${runs.join(', ')}`).toEqual([]);
});

Then('every run showed the result within {int} second(s)', function (this: CustomWorld, seconds: number) {
  const runs = this.vars.runs as number[];
  expect(runs.filter((ms) => ms > seconds * 1000), `Runs (ms): ${runs.join(', ')}`).toEqual([]);
});

When('I perform {string} {int} times, timing until its result is shown', async function (this: CustomWorld, action: string, runs: number) {
  const times: number[] = [];
  if (action.startsWith('Add to cart')) {
    await this.ensureGuestId();
    await this.productPage.open(product('Samsung galaxy s6').id);
    for (let i = 0; i < runs; i++) {
      const dialog = this.page.waitForEvent('dialog', { predicate: (d) => /^Product added/.test(d.message()) });
      const start = Date.now();
      await this.productPage.addToCart.click();
      await dialog;
      times.push(Date.now() - start);
      await this.page.waitForTimeout(300);
    }
  } else if (action.startsWith('Delete')) {
    for (let i = 0; i < runs; i++) await this.addToCartViaUi('Sony xperia z5');
    await this.cartPage.open();
    for (let i = 0; i < runs; i++) {
      const before = await this.cartPage.rows.count();
      const start = Date.now();
      await this.cartPage.rows.first().locator('a', { hasText: 'Delete' }).click();
      // The store reloads the cart after a delete; the result is shown when the reloaded list has one row fewer.
      await this.page.waitForEvent('load');
      await this.page.waitForFunction((n) => document.querySelectorAll('#tbodyid tr').length === n, before - 1);
      times.push(Date.now() - start);
      await this.cartPage.settle();
    }
  } else if (action.startsWith('Purchase')) {
    for (let i = 0; i < runs; i++) {
      await this.cartPage.open();
      await this.cartPage.placeOrder.click();
      await this.order.fields.name.waitFor({ state: 'visible' });
      await this.order.fill(VALID_ORDER);
      const start = Date.now();
      await this.order.purchase.click();
      await this.order.confirmationTitle.waitFor({ state: 'visible' });
      times.push(Date.now() - start);
    }
  } else {
    throw new Error(`Unknown action "${action}"`);
  }
  this.vars.runs = times;
  this.attach(`${action}: result shown after ${times.join(', ')} ms`, 'text/plain');
});

Given('I start a timer', function (this: CustomWorld) {
  this.vars.timerStart = Date.now();
});

Then('the timer shows under {int} minutes', function (this: CustomWorld, minutes: number) {
  const ms = Date.now() - (this.vars.timerStart as number);
  this.attach(`Journey took ${ms} ms`, 'text/plain');
  expect(ms, `The journey took ${Math.round(ms / 1000)} s`).toBeLessThan(minutes * 60_000);
});

// ---------- Transport security ----------

When('I open the address {string}', async function (this: CustomWorld, address: string) {
  this.vars.requestedAddress = address;
  await this.page.goto(address, { waitUntil: 'domcontentloaded' });
});

Then('the browser is redirected to the same page over HTTPS', async function (this: CustomWorld) {
  const requested = new URL(this.vars.requestedAddress as string);
  const now = new URL(this.page.url());
  expect(now.protocol, `Still on ${this.page.url()}`).toBe('https:');
  expect(now.hostname).toBe(requested.hostname);
  expect(now.pathname.replace(/\/index\.html$/, '/')).toBe(requested.pathname.replace(/\/index\.html$/, '/'));
  expect(now.search).toBe(requested.search);
});

Given('I record every network request', function (this: CustomWorld) {
  const urls: string[] = [];
  this.vars.requests = urls;
  this.page.context().on('request', (r) => urls.push(r.url()));
});

Then('every recorded request used HTTPS', function (this: CustomWorld) {
  const urls = this.vars.requests as string[];
  expect(urls.length).toBeGreaterThan(0);
  const insecure = urls.filter((u) => !/^(https:|data:|blob:|about:)/.test(u));
  expect([...new Set(insecure)], 'Requests not made over HTTPS').toEqual([]);
});

Then('the browser reported no mixed content', function (this: CustomWorld) {
  expect(this.consoleMessages.filter((m) => /mixed content/i.test(m))).toEqual([]);
});

Given('I record every network response', function (this: CustomWorld) {
  const bodies: Promise<{ url: string; body: string }>[] = [];
  this.vars.responses = bodies;
  this.page.context().on('response', (r: Response) => {
    const type = r.headers()['content-type'] ?? '';
    // Only pages and API answers can echo what the shopper typed; scripts, styles and media are static files.
    if (!/json|html|text\/plain/.test(type) && !r.url().includes('api.demoblaze.com')) return;
    bodies.push(
      r
        .text()
        .then((body) => ({ url: r.url(), body }))
        .catch(() => ({ url: r.url(), body: '' })),
    );
  });
});

Then('no recorded response contains {string} in plain or encoded form', async function (this: CustomWorld, secret: string) {
  const forms = [secret, Buffer.from(secret).toString('base64'), Buffer.from(secret).toString('base64').replace(/=+$/, ''), encodeURIComponent(secret)];
  const responses = await Promise.all(this.vars.responses as Promise<{ url: string; body: string }>[]);
  const leaks = responses.filter((r) => forms.some((f) => r.body.includes(f))).map((r) => r.url);
  expect(leaks, `Responses that contain "${secret}"`).toEqual([]);
});

Then('no recorded response contains {string}', async function (this: CustomWorld, secret: string) {
  const responses = await Promise.all(this.vars.responses as Promise<{ url: string; body: string }>[]);
  const leaks = responses.filter((r) => r.body.includes(secret)).map((r) => r.url);
  expect(leaks, `Responses that contain "${secret}"`).toEqual([]);
});

Then('the session cookie has the Secure and HttpOnly flags', async function (this: CustomWorld) {
  const cookie = (await this.page.context().cookies()).find((c) => c.name === 'tokenp_');
  expect(cookie, 'No session cookie was set').toBeDefined();
  expect({ secure: cookie!.secure, httpOnly: cookie!.httpOnly }, 'Session cookie flags').toEqual({ secure: true, httpOnly: true });
});

Then('page scripts cannot read the session cookie', async function (this: CustomWorld) {
  const token = (await this.page.context().cookies()).find((c) => c.name === 'tokenp_')?.value ?? '';
  const readable = await this.page.evaluate(() => document.cookie);
  expect(token && readable.includes(token), 'document.cookie returns the session token').toBeFalsy();
});

// ---------- Needs a person ----------

Then(
  'the stored record for the new account holds a hash of the password, not the password or a reversible encoding',
  pending,
);
Then('the application logs do not contain {string}', pending);
Then('the stored order does not hold the full card number in plain text', pending);
Given('an uptime monitor checks the home page at least every minute', pending);
Then("the monitor's availability for the last calendar month is at least {float}%", pending);

// ---------- Accessibility ----------

/** Opens a page or dialog for an accessibility check and remembers what to scan. */
async function showForCheck(world: CustomWorld, what: string) {
  const key = what.toLowerCase().replace(/-/g, ' ').replace(/ form$| window$/, '');
  const scopes: Record<string, string> = {
    'order': '#orderModal',
    'sign up': '#signInModal',
    'log in': '#logInModal',
    'contact': '#exampleModal',
    'about us': '#videoModal',
  };
  switch (key) {
    case 'home page':
      await world.homePage.open();
      break;
    case 'product page':
      await world.productPage.open(product('Samsung galaxy s6').id);
      break;
    case 'cart page':
      await world.cartPage.open();
      break;
    case 'order':
      await world.cartPage.open();
      await world.cartPage.placeOrder.click();
      await world.order.fields.name.waitFor({ state: 'visible' });
      break;
    case 'sign up':
      await world.homePage.open();
      await world.nav.signUp.click();
      await world.auth.signUpUsername.waitFor({ state: 'visible' });
      break;
    case 'log in':
      await world.homePage.open();
      await world.nav.logIn.click();
      await world.auth.logInUsername.waitFor({ state: 'visible' });
      break;
    case 'contact':
      await world.homePage.open();
      await world.nav.contact.click();
      await world.info.contactEmail.waitFor({ state: 'visible' });
      break;
    case 'about us':
      await world.homePage.open();
      await world.nav.aboutUs.click();
      await world.info.video.waitFor({ state: 'visible' });
      break;
    default:
      throw new Error(`Unknown page or form "${what}"`);
  }
  await world.page.waitForTimeout(500); // let the dialog's fade-in finish
  world.vars.scope = scopes[key];
}

When(/^I show the (.+) for the accessibility scan$/, async function (this: CustomWorld, what: string) {
  await showForCheck(this, what);
});

Then('an automated WCAG 2.2 AA scan reports no violations', async function (this: CustomWorld) {
  let builder = new AxeBuilder({ page: this.page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']);
  if (this.vars.scope) builder = builder.include(this.vars.scope as string);
  const { violations } = await builder.analyze();
  const summary = violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length} element(s)): ${v.help}`);
  this.attach(JSON.stringify(violations, null, 2), 'application/json');
  expect(summary, 'WCAG 2.2 AA violations').toEqual([]);
});

Then('every field in the form has a visible label', async function (this: CustomWorld) {
  const scope = this.page.locator(this.vars.scope as string);
  const fields = await scope.locator('input:visible, textarea:visible, select:visible').all();
  expect(fields.length, 'The form has no fields').toBeGreaterThan(0);
  const missing: string[] = [];
  for (const field of fields) {
    const id = await field.getAttribute('id');
    const label = id ? scope.locator(`label[for="${id}"]`) : scope.locator('label').filter({ has: field });
    const wrapped = scope.locator('label').filter({ has: field });
    if (!(await label.first().isVisible().catch(() => false)) && !(await wrapped.first().isVisible().catch(() => false))) {
      missing.push(id ?? (await field.evaluate((el) => el.outerHTML.slice(0, 80))));
    }
  }
  expect(missing, 'Fields without a visible label linked to them').toEqual([]);
});

Then('selecting each label puts focus in its field', async function (this: CustomWorld) {
  const scope = this.page.locator(this.vars.scope as string);
  const labels = await scope.locator('label:visible').all();
  const wrong: string[] = [];
  for (const label of labels) {
    const text = (await label.innerText()).trim();
    const target = await label.getAttribute('for');
    await label.click();
    const focused = await this.page.evaluate(() => document.activeElement?.id ?? '');
    // The label must focus the field it sits next to (the next field after it in the form).
    const next = await label.evaluate((el) => {
      const all = Array.from(el.closest('form, .modal-body')?.querySelectorAll('label, input, textarea, select') ?? []);
      const after = all.slice(all.indexOf(el) + 1).find((e) => e.tagName !== 'LABEL');
      return (after as HTMLElement | undefined)?.id ?? '';
    });
    if (!target || focused !== next) wrong.push(`"${text}" focuses "${focused || 'nothing'}" instead of "${next}"`);
  }
  expect(wrong, 'Labels that do not put focus in their own field').toEqual([]);
});

When('I cause the {string} message', async function (this: CustomWorld, trigger: string) {
  switch (trigger) {
    case 'add to cart':
      await this.ensureGuestId();
      await this.productPage.open(product('Samsung galaxy s6').id);
      this.vars.messageStart = this.dialogs.length;
      this.vars.expectedMessage = /Product added/;
      await this.productPage.addToCart.click();
      break;
    case 'empty log-in submit':
      await showForCheck(this, 'log in');
      this.vars.messageStart = this.dialogs.length;
      this.vars.expectedMessage = /Please fill out Username and Password/;
      await this.auth.logInSubmit.click();
      break;
    case 'wrong password':
      await showForCheck(this, 'log in');
      await this.auth.logInUsername.fill(this.registeredUser.username);
      await this.auth.logInPassword.fill('WrongPass1');
      this.vars.messageStart = this.dialogs.length;
      this.vars.expectedMessage = /Wrong password/;
      await this.auth.logInSubmit.click();
      break;
    case 'invalid contact email':
      await showForCheck(this, 'contact');
      await this.info.contactEmail.fill('plainaddress');
      await this.info.contactName.fill('Alex Morgan');
      await this.info.contactMessage.fill('Is the MacBook Pro in stock?');
      this.vars.messageStart = this.dialogs.length;
      this.vars.expectedMessage = /e-?mail/i;
      await this.info.contactSend.click();
      break;
    default:
      throw new Error(`Unknown trigger "${trigger}"`);
  }
  await this.page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined);
  await this.page.waitForTimeout(1500);
});

Then('the message is shown on the page, not in a browser pop-up', async function (this: CustomWorld) {
  const popUps = this.dialogs.slice(this.vars.messageStart as number);
  expect(popUps, 'The message was shown in a browser pop-up').toEqual([]);
  const onPage = this.page.getByText(this.vars.expectedMessage as RegExp).first();
  await expect(onPage, 'The message is not shown on the page').toBeVisible();
});

Then('the message is in a live region that a screen reader announces', async function (this: CustomWorld) {
  const pattern = this.vars.expectedMessage as RegExp;
  const announced = await this.page.evaluate(
    ({ source, flags }) => {
      const re = new RegExp(source, flags);
      return Array.from(document.querySelectorAll('[aria-live], [role="alert"], [role="status"]')).some(
        (el) => (el as HTMLElement).getAttribute('aria-live') !== 'off' && re.test((el as HTMLElement).innerText),
      );
    },
    { source: pattern.source, flags: pattern.flags },
  );
  expect(announced, 'The message is not in an ARIA live region (role alert/status or aria-live)').toBe(true);
});

When('I complete the {string} journey with the keyboard alone', async function (this: CustomWorld, journey: string) {
  const failures: string[] = [];
  const focusIssues: string[] = [];
  this.vars.journeyFailures = failures;
  this.vars.focusIssues = focusIssues;

  const keyTo = async (target: Locator, name: string) => {
    const reached = await tabTo(this.page, target, 60);
    if (!reached) throw new Error(`${name} cannot be reached with Tab / Shift+Tab`);
    if (!(await hasVisibleFocus(this.page))) focusIssues.push(`${name} has no visible focus indicator`);
  };
  const press = async (target: Locator, name: string, key = 'Enter') => {
    await keyTo(target, name);
    await this.page.keyboard.press(key);
  };
  const type = async (target: Locator, name: string, text: string) => {
    await keyTo(target, name);
    await this.page.keyboard.type(text);
  };
  const waitForDialog = (re: RegExp) =>
    expect.poll(() => this.dialogs.some((d) => re.test(d)), { message: `No "${re.source}" message`, timeout: 15000 }).toBe(true);

  try {
    switch (journey) {
      case 'browse by category':
        await this.homePage.open();
        await press(this.homePage.category('Phones'), 'The Phones category');
        await expect
          .poll(async () => (await this.homePage.productNames()).sort().join('|'), { message: 'Phones were not shown' })
          .toBe([...productsIn('Phones')].sort().join('|'));
        break;
      case 'add to cart':
        await this.ensureGuestId();
        await this.homePage.open();
        await press(this.homePage.cardName(this.homePage.card('Samsung galaxy s6')), 'The Samsung galaxy s6 product link');
        await this.page.waitForURL(/prod\.html/);
        await this.productPage.addToCart.waitFor({ state: 'visible' });
        await press(this.productPage.addToCart, 'Add to cart');
        await waitForDialog(/^Product added/);
        break;
      case 'checkout':
        await this.addToCartViaUi('Samsung galaxy s6');
        await this.cartPage.open();
        await press(this.cartPage.placeOrder, 'Place Order');
        await this.order.fields.name.waitFor({ state: 'visible' });
        await type(this.order.fields.name, 'Name', VALID_ORDER.name!);
        await type(this.order.fields.card, 'Credit card', VALID_ORDER.card!);
        await type(this.order.fields.month, 'Month', VALID_ORDER.month!);
        await type(this.order.fields.year, 'Year', VALID_ORDER.year!);
        await press(this.order.purchase, 'Purchase');
        await this.order.confirmationTitle.waitFor({ state: 'visible' });
        if (await tabTo(this.page, this.order.confirmationOk, 20)) {
          await this.page.keyboard.press('Enter');
        } else {
          // Tab cannot reach OK; Enter still confirms if the dialog handles it itself.
          focusIssues.push('OK on the confirmation cannot be reached with Tab');
          await this.page.keyboard.press('Enter');
        }
        await this.page.waitForURL(/index\.html/);
        break;
      case 'sign up':
        await this.homePage.open();
        await press(this.nav.signUp, 'Sign up');
        await this.auth.signUpUsername.waitFor({ state: 'visible' });
        await type(this.auth.signUpUsername, 'Username', uniqueUsername('qe_user'));
        await type(this.auth.signUpPassword, 'Password', 'Abcd1234');
        await press(this.auth.signUpSubmit, 'the Sign up button');
        await waitForDialog(/^Sign up successful/);
        break;
      case 'log in':
        await this.homePage.open();
        await press(this.nav.logIn, 'Log in');
        await this.auth.logInUsername.waitFor({ state: 'visible' });
        await type(this.auth.logInUsername, 'Username', this.registeredUser.username);
        await type(this.auth.logInPassword, 'Password', this.registeredUser.password);
        await press(this.auth.logInSubmit, 'the Log in button');
        await expect(this.nav.welcome).toHaveText(`Welcome ${this.registeredUser.username}`);
        break;
      case 'contact':
        await this.homePage.open();
        await press(this.nav.contact, 'Contact');
        await this.info.contactEmail.waitFor({ state: 'visible' });
        await type(this.info.contactEmail, 'Contact Email', 'alex.morgan@example.com');
        await type(this.info.contactName, 'Contact Name', 'Alex Morgan');
        await type(this.info.contactMessage, 'Message', 'Is the MacBook Pro in stock?');
        await press(this.info.contactSend, 'Send message');
        await waitForDialog(/^Thanks for the message/);
        break;
      default:
        throw new Error(`Unknown journey "${journey}"`);
    }
  } catch (error) {
    failures.push((error as Error).message.split('\n')[0]);
  }
});

Then('every step of the journey was completed', function (this: CustomWorld) {
  expect(this.vars.journeyFailures, 'The journey could not be completed with the keyboard').toEqual([]);
});

Then('focus was always visible and never trapped', function (this: CustomWorld) {
  expect(this.vars.focusIssues, 'Focus problems').toEqual([]);
});

// ---------- Browsers ----------

When('I run the main journeys in {word}', async function (this: CustomWorld, name: BrowserName) {
  const failures: string[] = [];
  this.vars.browserFailures = failures;
  const original = this.page;
  let other: Browser | undefined;
  const step = async (label: string, run: () => Promise<void>) => {
    try {
      await run();
    } catch (error) {
      failures.push(`${label}: ${(error as Error).message.split('\n')[0]}`);
    }
  };
  try {
    const { type, options } = browserLaunch(name);
    other = await type.launch({ ...options, headless: config.headless });
    const ctx = await other.newContext({ baseURL: config.baseUrl });
    ctx.setDefaultNavigationTimeout(config.timeouts.navigation);
    ctx.setDefaultTimeout(config.timeouts.action);
    this.usePage(await ctx.newPage());

    await step('Browse by category and open a product', async () => {
      await this.homePage.open();
      await this.homePage.selectCategory('Phones', productsIn('Phones'));
      await this.homePage.cardName(this.homePage.card('Samsung galaxy s6')).click();
      await expect(this.productPage.name).toHaveText('Samsung galaxy s6');
    });
    await step('Add to cart, review the cart and place an order', async () => {
      await this.addToCartViaUi('Samsung galaxy s6');
      await this.cartPage.open();
      expect(await this.cartPage.names()).toContain('Samsung galaxy s6');
      await this.cartPage.placeOrder.click();
      await this.order.fields.name.waitFor({ state: 'visible' });
      await this.order.fill(VALID_ORDER);
      await this.order.purchase.click();
      await expect(this.order.confirmationTitle).toHaveText('Thank you for your purchase!');
      await this.order.confirmationOk.click();
    });
    await step('Sign up, log in and log out', async () => {
      const user = { username: uniqueUsername('qe_user'), password: 'Abcd1234' };
      await this.homePage.open();
      await this.nav.signUp.click();
      await this.auth.signUpUsername.waitFor({ state: 'visible' });
      await this.auth.signUpUsername.fill(user.username);
      await this.auth.signUpPassword.fill(user.password);
      await this.auth.signUpSubmit.click();
      await this.expectMessage('Sign up successful.');
      await this.page.reload();
      await this.logInViaUi(user);
      await this.logOutViaUi();
    });
    await step('Send a contact message', async () => {
      await this.homePage.open();
      await this.nav.contact.click();
      await this.info.contactEmail.waitFor({ state: 'visible' });
      await this.info.contactEmail.fill('alex.morgan@example.com');
      await this.info.contactName.fill('Alex Morgan');
      await this.info.contactMessage.fill('Is the MacBook Pro in stock?');
      await this.info.contactSend.click();
      await this.expectMessage('Thanks for the message!!');
    });
  } catch (error) {
    failures.push(`Could not start ${name}: ${(error as Error).message.split('\n')[0]}`);
  } finally {
    this.usePage(original);
    await other?.close().catch(() => undefined);
  }
});

Then('every main journey worked in that browser', function (this: CustomWorld) {
  expect(this.vars.browserFailures, 'Journeys that failed').toEqual([]);
});

// ---------- Widths ----------

When('I set the browser window to {int} px wide', async function (this: CustomWorld, width: number) {
  await this.page.setViewportSize({ width, height: width < 768 ? 740 : 900 });
});

Then('the top menu can be opened and used', async function (this: CustomWorld) {
  await this.homePage.open();
  const toggler = this.page.locator('.navbar-toggler');
  if (await toggler.isVisible()) await toggler.click();
  await expect(this.nav.cart).toBeVisible();
  await this.nav.cart.click();
  await expect(this.page).toHaveURL(/cart\.html/);
});

/** Opens the home, product, cart and order pages in turn and runs `check` on each with its key control. */
async function eachPage(world: CustomWorld, check: (page: string, control: Locator) => Promise<void>) {
  await world.homePage.open();
  await check('home page', world.homePage.productCards.first());
  await world.productPage.open(product('Samsung galaxy s6').id);
  await check('product page', world.productPage.addToCart);
  await world.cartPage.open();
  await check('cart page', world.cartPage.placeOrder);
  await world.cartPage.placeOrder.click();
  await world.order.fields.name.waitFor({ state: 'visible' });
  await world.page.waitForTimeout(500);
  await check('order form', world.order.purchase);
}

Then(
  'the home, product, cart and order pages are usable without horizontal scrolling',
  async function (this: CustomWorld) {
    const problems: string[] = [];
    const covered: string[] = [];
    await eachPage(this, async (page, control) => {
      const { scroll, client } = await this.page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      if (scroll > client + 1) problems.push(`${page} needs horizontal scrolling (${scroll} px content in ${client} px)`);
      await control.scrollIntoViewIfNeeded().catch(() => undefined);
      if (!(await control.isVisible())) problems.push(`${page}: its main control is not shown`);
      const box = await control.boundingBox();
      const viewport = this.page.viewportSize();
      if (box && viewport && (box.x < 0 || box.x + box.width > viewport.width + 1)) covered.push(`${page}: main control is cut off`);
      if (box) {
        const onTop = await control.evaluate((el) => {
          const r = el.getBoundingClientRect();
          const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return !!hit && (el === hit || el.contains(hit) || hit.contains(el));
        });
        if (!onTop) covered.push(`${page}: main control is covered by another element`);
      }
    });
    this.vars.coveredControls = covered;
    expect(problems, 'Layout problems').toEqual([]);
  },
);

Then('no control on those pages is cut off or covered', function (this: CustomWorld) {
  expect(this.vars.coveredControls, 'Controls cut off or covered').toEqual([]);
});

// ---------- Identifiers ----------

/** The identifier of an element: a test attribute if it has one, otherwise its id. */
async function identifierOf(el: Locator): Promise<string | null> {
  return el.evaluate(
    (e) => e.getAttribute('data-testid') ?? e.getAttribute('data-test') ?? e.getAttribute('data-qa') ?? (e.id || null),
  );
}

async function countWithIdentifier(page: Page, identifier: string): Promise<number> {
  return page.evaluate(
    (id) =>
      document.querySelectorAll(`[data-testid="${CSS.escape(id)}"], [data-test="${CSS.escape(id)}"], [data-qa="${CSS.escape(id)}"], [id="${CSS.escape(id)}"]`).length,
    identifier,
  );
}

When(/^I look at the (.+)$/, async function (this: CustomWorld, element: string) {
  const groups: { page: () => Promise<void>; elements: () => Locator }[] = [];
  const home = async () => this.homePage.open();
  const cart = async () => this.cartPage.open();
  switch (element) {
    case 'top menu items':
      groups.push({ page: home, elements: () => this.page.locator('#navbarExample .nav-link:visible') });
      break;
    case 'category links':
      groups.push({ page: home, elements: () => this.homePage.categoryLinks });
      break;
    case 'product cards':
      groups.push({ page: home, elements: () => this.homePage.productCards });
      break;
    case 'Add to cart':
      groups.push({ page: async () => this.productPage.open(1), elements: () => this.productPage.addToCart });
      break;
    case 'cart rows':
      groups.push({ page: cart, elements: () => this.cartPage.rows });
      break;
    case 'Delete':
      groups.push({ page: cart, elements: () => this.cartPage.rows.locator('a', { hasText: 'Delete' }) });
      break;
    case 'Place Order':
      groups.push({ page: cart, elements: () => this.cartPage.placeOrder });
      break;
    case 'every form field and button':
      groups.push({
        page: home,
        elements: () => this.page.locator('#signInModal, #logInModal, #exampleModal').locator('input, textarea, .modal-footer button'),
      });
      groups.push({ page: cart, elements: () => this.page.locator('#orderModal').locator('input, .modal-footer button') });
      break;
    case 'confirmation messages':
      groups.push({
        page: async () => {
          await this.cartPage.open();
          await this.cartPage.placeOrder.click();
          await this.order.fields.name.waitFor({ state: 'visible' });
          await this.order.fill(VALID_ORDER);
          await this.order.purchase.click();
          await this.order.confirmationTitle.waitFor({ state: 'visible' });
        },
        elements: () => this.page.locator('.sweet-alert h2, .sweet-alert p.lead, .sweet-alert button.confirm'),
      });
      break;
    default:
      throw new Error(`Unknown element group "${element}"`);
  }
  const results: { element: string; identifier: string | null; count: number }[] = [];
  for (const group of groups) {
    await group.page();
    const all = await group.elements().all();
    expect(all.length, `No ${element} found`).toBeGreaterThan(0);
    for (const el of all) {
      const identifier = await identifierOf(el);
      const label = (await el.evaluate((e) => (e as HTMLElement).innerText?.trim().split('\n')[0] || e.outerHTML.slice(0, 60))) ?? '';
      results.push({ element: label, identifier, count: identifier ? await countWithIdentifier(this.page, identifier) : 0 });
    }
  }
  this.vars.identifiers = results;
});

Then('each of them has an identifier meant for testing', function (this: CustomWorld) {
  const results = this.vars.identifiers as { element: string; identifier: string | null }[];
  expect(results.filter((r) => !r.identifier).map((r) => r.element), 'Elements without an identifier').toEqual([]);
});

Then('no two elements on the page share an identifier', function (this: CustomWorld) {
  const results = this.vars.identifiers as { element: string; identifier: string | null; count: number }[];
  const shared = results.filter((r) => r.identifier && r.count !== 1).map((r) => `${r.element} (${r.identifier} x${r.count})`);
  expect([...new Set(shared)], 'Identifiers used by more than one element').toEqual([]);
});

When('I record the identifiers of all key elements', async function (this: CustomWorld) {
  const record: Record<string, string | null> = {};
  const add = async (key: string, el: Locator) => {
    record[key] = (await el.count()) ? await identifierOf(el.first()) : null;
  };
  await this.homePage.open();
  for (const name of ['logo', 'home', 'contact', 'aboutUs', 'cart', 'logIn', 'signUp'] as const) await add(`menu.${name}`, this.nav[name]);
  for (const category of ['Phones', 'Laptops', 'Monitors'] as const) await add(`category.${category}`, this.homePage.category(category));
  await add('home.productGrid', this.homePage.productGrid);
  await add('home.next', this.homePage.next);
  await add('home.previous', this.homePage.previous);
  for (const [key, el] of Object.entries({
    signUpUsername: this.auth.signUpUsername,
    signUpPassword: this.auth.signUpPassword,
    logInUsername: this.auth.logInUsername,
    logInPassword: this.auth.logInPassword,
    contactEmail: this.info.contactEmail,
    contactName: this.info.contactName,
    contactMessage: this.info.contactMessage,
  })) await add(`form.${key}`, el);
  await this.productPage.open(1);
  await add('product.name', this.productPage.name);
  await add('product.addToCart', this.productPage.addToCart);
  await this.cartPage.open();
  await add('cart.rows', this.cartPage.rows);
  await add('cart.total', this.cartPage.total);
  await add('cart.placeOrder', this.cartPage.placeOrder);
  for (const [key, el] of Object.entries(this.order.fields)) await add(`order.${key}`, el);
  this.vars.identifierRecord = record;
  this.attach(JSON.stringify(record, null, 2), 'application/json');
});

Then('every identifier matches the previous release, except for removed elements', function (this: CustomWorld) {
  const now = this.vars.identifierRecord as Record<string, string | null>;
  if (process.env.UPDATE_BASELINE === 'true' || !fs.existsSync(BASELINE_FILE)) {
    fs.writeFileSync(BASELINE_FILE, `${JSON.stringify({ recordedAt: new Date().toISOString(), identifiers: now }, null, 2)}\n`);
    this.attach(`Baseline recorded in ${BASELINE_FILE}; later runs compare against it.`, 'text/plain');
    return;
  }
  const baseline = JSON.parse(fs.readFileSync(BASELINE_FILE, 'utf-8')).identifiers as Record<string, string | null>;
  const changed = Object.entries(baseline)
    .filter(([key, before]) => key in now && now[key] !== null && now[key] !== before)
    .map(([key, before]) => `${key}: ${before} -> ${now[key]}`);
  expect(changed, 'Identifiers that changed since the previous release').toEqual([]);
});
