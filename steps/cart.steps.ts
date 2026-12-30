import { Given, Then, When } from '@cucumber/cucumber';
import { accountCart, addToAccountCart, loginToken } from '../utils/api';
import { product, productList } from '../utils/catalogue';
import { expect } from '../utils/expect';
import type { CustomWorld } from './world';

const FAILURE_MESSAGE = /could ?n[o']t|cannot|can't|failed|unable|try again|offline|connection|network|went wrong/i;

// ---------- Preconditions ----------

Given('the cart is empty', async function (this: CustomWorld) {
  const token = await this.sessionToken();
  if (token) {
    expect(await accountCart(token), 'the account cart should start empty').toEqual([]);
  } else {
    // A new guest identifier starts with an empty cart.
    await this.ensureGuestId();
  }
});

Given('the registered user\'s cart is empty', async function (this: CustomWorld) {
  const token = await loginToken(this.registeredUser);
  expect(await accountCart(token)).toEqual([]);
});

Given('the cart contains {string}', async function (this: CustomWorld, names: string) {
  const token = await this.sessionToken();
  if (token) {
    for (const name of productList(names)) await addToAccountCart(token, product(name).id);
  } else {
    for (const name of productList(names)) await this.addToCartViaUi(name);
  }
});

Given('the registered user\'s account cart contains {string}', async function (this: CustomWorld, names: string) {
  await this.addToAccountCart(this.registeredUser, productList(names));
});

// ---------- Actions ----------

When('I select Add to cart', async function (this: CustomWorld) {
  await this.productPage.addToCart.click();
  // Give the store time to answer (a confirmation, or nothing when offline).
  await this.page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined);
  await this.page.waitForTimeout(1000);
});

When('I add {string} to the cart', async function (this: CustomWorld, name: string) {
  await this.addToCartViaUi(name);
});

When('I delete {string} from the cart', async function (this: CustomWorld, name: string) {
  await this.cartPage.delete(name);
});

When('the browser goes offline', async function (this: CustomWorld) {
  await this.page.context().setOffline(true);
});

When('the browser goes back online', async function (this: CustomWorld) {
  await this.page.context().setOffline(false);
});

When('I switch to a second browser', async function (this: CustomWorld) {
  const context = await this.newContext();
  this.extraContexts.push(context);
  this.usePage(await context.newPage());
});

When('I close the browser completely and open it again', async function (this: CustomWorld) {
  // Closing a browser drops session cookies (those with no expiry date) and
  // keeps persistent ones, so only persistent cookies are carried over.
  const state = await this.page.context().storageState();
  const persistent = { ...state, cookies: state.cookies.filter((c) => c.expires !== -1) };
  this.attach(
    `Cookies kept after closing the browser: ${persistent.cookies.map((c) => c.name).join(', ') || '(none)'}; ` +
      `dropped: ${state.cookies.filter((c) => c.expires === -1).map((c) => c.name).join(', ') || '(none)'}`,
    'text/plain',
  );
  const context = await this.newContext({ storageState: persistent });
  this.extraContexts.push(context);
  this.usePage(await context.newPage());
});

// ---------- Messages ----------

Then('the message {string} has been shown {int} times', async function (this: CustomWorld, text: string, times: number) {
  await expect.poll(() => this.dialogs.filter((d) => d === text).length, { message: `pop-ups seen: ${JSON.stringify(this.dialogs)}` }).toBeGreaterThanOrEqual(times);
});

Then('a friendly message explains that the action failed and what to do next', async function (this: CustomWorld) {
  const where = await this.findMessage(FAILURE_MESSAGE, 8000);
  expect(where, `No message explained the failure. Pop-ups seen: ${JSON.stringify(this.dialogs)}`).toBeDefined();
});

// ---------- Cart contents ----------

Then('the cart has {int} rows', async function (this: CustomWorld, count: number) {
  await expect(this.cartPage.rows).toHaveCount(count);
});

Then('the cart lists {string} {int} time(s)', async function (this: CustomWorld, name: string, times: number) {
  await expect.poll(async () => (await this.cartPage.names()).filter((n) => n === name).length, { message: `rows for ${name}` }).toBe(times);
});

Then('the cart lists {string} {int} time(s) priced {string}', async function (this: CustomWorld, name: string, times: number, price: string) {
  await expect.poll(async () => (await this.cartPage.names()).filter((n) => n === name).length, { message: `rows for ${name}` }).toBe(times);
  const rows = (await this.cartPage.items()).filter((r) => r.name === name);
  expect(rows.map((r) => r.price)).toEqual(Array(times).fill(price));
});

Then('the cart lists exactly {string}', async function (this: CustomWorld, names: string) {
  await expect.poll(async () => (await this.cartPage.names()).sort()).toEqual(productList(names).sort());
});

Then('the cart does not list {string}', async function (this: CustomWorld, name: string) {
  await this.cartPage.settle();
  expect(await this.cartPage.names()).not.toContain(name);
});

Then('the cart total is {int}', async function (this: CustomWorld, total: number) {
  await expect
    .poll(async () => {
      const text = await this.cartPage.totalText();
      return text === '' ? '(empty)' : Number(text.replace(/[^0-9.]/g, ''));
    }, { message: 'cart total' })
    .toBe(total);
});

Then('the cart total is shown as {string}', async function (this: CustomWorld, total: string) {
  await expect(this.cartPage.total).toHaveText(total);
});

Then('the cart row for {string} shows a picture, the name, the price {string} and a Delete option', async function (this: CustomWorld, name: string, price: string) {
  const row = (await this.cartPage.items()).find((r) => r.name === name);
  expect(row, `no cart row for ${name}`).toBeDefined();
  expect(row).toEqual({ name, price, hasPicture: true, hasDelete: true });
});

Then('the Total panel shows a Place Order button', async function (this: CustomWorld) {
  await expect(this.cartPage.placeOrder).toBeVisible();
  await expect(this.cartPage.placeOrder).toHaveText('Place Order');
});

Then('the browser keeps the guest\'s cart identifier for at least {int} days', async function (this: CustomWorld, days: number) {
  const cookie = (await this.page.context().cookies()).find((c) => c.name === 'user');
  expect(cookie, 'guest identifier cookie "user"').toBeDefined();
  const lifetimeDays = cookie!.expires === -1 ? 0 : (cookie!.expires * 1000 - Date.now()) / 86_400_000;
  this.attach(
    cookie!.expires === -1
      ? 'The "user" cookie is a session cookie: it is deleted when the browser closes.'
      : `The "user" cookie expires in ${lifetimeDays.toFixed(1)} days.`,
    'text/plain',
  );
  expect(lifetimeDays, 'days the guest cart identifier is kept').toBeGreaterThanOrEqual(days);
});
