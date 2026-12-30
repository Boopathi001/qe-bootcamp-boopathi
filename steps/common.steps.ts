import { Given, Then, When } from '@cucumber/cucumber';
import type { Locator } from '@playwright/test';
import { createUser } from '../utils/api';
import { product } from '../utils/catalogue';
import { expect } from '../utils/expect';
import { focusTarget, hasVisibleFocus, tabTo } from '../utils/keyboard';
import type { CustomWorld } from './world';

// ---------- Opening pages ----------

When('I open the home page', async function (this: CustomWorld) {
  await this.homePage.open();
});

When('I open the product page for {string}', async function (this: CustomWorld, name: string) {
  await this.productPage.open(product(name).id);
});

When('I open the cart page', async function (this: CustomWorld) {
  await this.cartPage.open();
});

When('I reload the page', async function (this: CustomWorld) {
  await this.page.reload();
  await this.page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined);
});

When('I press the browser Back button', async function (this: CustomWorld) {
  await this.page.goBack();
  await this.page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined);
});

Given('the browser cache is empty', async function (this: CustomWorld) {
  // Every scenario runs in a new browser context, which starts with an empty cache.
  expect(await this.context.cookies()).toEqual([]);
});

// ---------- Top menu ----------

When('I select the PRODUCT STORE logo', async function (this: CustomWorld) {
  await this.nav.logo.click();
  await this.page.waitForLoadState('domcontentloaded');
});

When('I select Home in the top menu', async function (this: CustomWorld) {
  await this.nav.home.click();
  await this.page.waitForLoadState('domcontentloaded');
});

When('I select Cart in the top menu', async function (this: CustomWorld) {
  await this.nav.cart.click();
  await this.page.waitForURL(/cart\.html/);
  await this.cartPage.settle();
});

Then('the top menu is shown', async function (this: CustomWorld) {
  await expect(this.nav.menu).toBeVisible();
});

Then('the top menu shows exactly {string}', async function (this: CustomWorld, items: string) {
  const expected = items.split(',').map((s) => s.trim());
  await expect.poll(() => this.nav.visibleItems()).toEqual(expected);
});

Then('the logged-in menu items are not shown', async function (this: CustomWorld) {
  await expect(this.nav.welcome).toBeHidden();
  await expect(this.nav.logOut).toBeHidden();
});

Then('the Log in and Sign up menu items are not shown', async function (this: CustomWorld) {
  await expect(this.nav.logIn).toBeHidden();
  await expect(this.nav.signUp).toBeHidden();
});

Then('the Log in and Sign up menu items are shown', async function (this: CustomWorld) {
  await expect(this.nav.logIn).toBeVisible();
  await expect(this.nav.signUp).toBeVisible();
});

Then('the top menu shows Welcome and Log out for the registered user', async function (this: CustomWorld) {
  await expect(this.nav.welcome).toHaveText(`Welcome ${this.registeredUser.username}`);
  await expect(this.nav.logOut).toBeVisible();
});

// ---------- Where the shopper is ----------

Then('the browser tab title is {string}', async function (this: CustomWorld, title: string) {
  await expect(this.page).toHaveTitle(title);
});

Then('the home page is shown with the product grid', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/\/(index\.html)?(\?.*)?$/);
  await expect(this.homePage.productCards.first()).toBeVisible();
});

Then('the cart page is shown', async function (this: CustomWorld) {
  await expect(this.page).toHaveURL(/cart\.html/);
  await expect(this.cartPage.productsHeading).toBeVisible();
  await expect(this.cartPage.totalHeading).toBeVisible();
});

Then('the product page for {string} is shown', async function (this: CustomWorld, name: string) {
  await expect(this.page).toHaveURL(new RegExp(`prod\\.html\\?idp_=${product(name).id}(?!\\d)`));
  await expect(this.productPage.name).toHaveText(name);
});

Then('the footer is shown', async function (this: CustomWorld) {
  await this.info.footer.scrollIntoViewIfNeeded();
  await expect(this.info.footer).toBeVisible();
});

// ---------- Accounts ----------

Given('I am not logged in', async function (this: CustomWorld) {
  const cookies = await this.context.cookies();
  expect(cookies.find((c) => c.name === 'tokenp_')).toBeUndefined();
});

Given('a registered user exists', async function (this: CustomWorld) {
  this.user = await createUser();
});

Given('a second registered user exists', async function (this: CustomWorld) {
  this.secondUser = await createUser();
});

Given('the registered user is logged in', async function (this: CustomWorld) {
  if (!this.user) this.user = await createUser();
  await this.logInViaCookie(this.user);
});

When('I log in as the registered user', async function (this: CustomWorld) {
  await this.logInViaUi(this.registeredUser);
});

When('I log in as the second registered user', async function (this: CustomWorld) {
  if (!this.secondUser) throw new Error('No second user: add "Given a second registered user exists"');
  await this.logInViaUi(this.secondUser);
});

When('I log out', async function (this: CustomWorld) {
  await this.logOutViaUi();
});

Then('I am logged in as the registered user', async function (this: CustomWorld) {
  await expect(this.nav.welcome).toHaveText(`Welcome ${this.registeredUser.username}`);
  await expect(this.nav.logOut).toBeVisible();
  await expect(this.nav.logIn).toBeHidden();
  await expect(this.nav.signUp).toBeHidden();
});

Then('I am not logged in to the store', async function (this: CustomWorld) {
  await expect(this.nav.logIn).toBeVisible();
  await expect(this.nav.signUp).toBeVisible();
  await expect(this.nav.welcome).toBeHidden();
  await expect(this.nav.logOut).toBeHidden();
});

// ---------- Messages ----------

Then('the message {string} is shown', async function (this: CustomWorld, text: string) {
  await this.expectMessage(text);
});

Then('no browser pop-up was shown', async function (this: CustomWorld) {
  expect(this.dialogs, 'Browser pop-ups were shown').toEqual([]);
});

// ---------- Keyboard ----------

When('I press the {string} key', async function (this: CustomWorld, key: string) {
  await this.page.keyboard.press(key);
});

When(/^I press Tab until (.+) has focus$/, async function (this: CustomWorld, target: string) {
  const locator: Locator = focusTarget(this, target);
  const reached = await tabTo(this.page, locator);
  expect(reached, `Could not move keyboard focus to ${target} with Tab / Shift+Tab`).toBe(true);
});

Then('the focused element shows a visible focus indicator', async function (this: CustomWorld) {
  expect(await hasVisibleFocus(this.page), 'The focused element has no visible focus indicator').toBe(true);
});
