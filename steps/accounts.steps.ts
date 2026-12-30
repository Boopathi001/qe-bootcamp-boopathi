import { Then, When } from '@cucumber/cucumber';
import type { Page } from '@playwright/test';
import { accountExists, uniqueUsername } from '../utils/api';
import { expect } from '../utils/expect';
import type { CustomWorld } from './world';

/**
 * Turns a username or password from a feature file into the value to type:
 *   (empty)               -> ""
 *   (new unique)          -> a fresh username, the same one for the whole scenario
 *   (unknown)             -> a username nobody has registered
 *   (registered username) -> the scenario's registered user
 *   (registered password) -> that user's password
 * Anything else is typed as written.
 */
function credential(world: CustomWorld, value: string): string {
  switch (value) {
    case '(empty)':
      return '';
    case '(new unique)':
      return newUsername(world);
    case '(unknown)':
      return uniqueUsername('no_such_user');
    case '(registered username)':
      return world.registeredUser.username;
    case '(registered password)':
      return world.registeredUser.password;
    default:
      return value;
  }
}

function newUsername(world: CustomWorld): string {
  if (!world.vars.newUsername) world.vars.newUsername = uniqueUsername('qe_user');
  return world.vars.newUsername as string;
}

async function openSignUp(world: CustomWorld) {
  await world.nav.signUp.click();
  await expect(world.auth.signUpModal).toBeVisible();
  await world.auth.signUpUsername.waitFor({ state: 'visible' });
}

async function openLogIn(world: CustomWorld) {
  await world.nav.logIn.click();
  await expect(world.auth.logInModal).toBeVisible();
  await world.auth.logInUsername.waitFor({ state: 'visible' });
}

/** Waits until the store has answered the last sign-up or log-in (a pop-up, or the session is set). */
async function waitForAnswer(world: CustomWorld, before: number) {
  await expect
    .poll(async () => world.dialogs.length > before || (await world.nav.welcome.isVisible()), { timeout: 15000 })
    .toBe(true)
    .catch(() => undefined);
}

// ---------- Sign up ----------

When('I select Sign up in the top menu', async function (this: CustomWorld) {
  await openSignUp(this);
});

When('I select Log in in the top menu', async function (this: CustomWorld) {
  await openLogIn(this);
});

Then('the sign up form opens with Username and Password fields', async function (this: CustomWorld) {
  await expect(this.auth.signUpModal).toBeVisible();
  await expect(this.auth.signUpUsername).toBeVisible();
  await expect(this.auth.signUpPassword).toBeVisible();
  await expect(this.auth.signUpModal.getByText('Username:', { exact: true })).toBeVisible();
  await expect(this.auth.signUpModal.getByText('Password:', { exact: true })).toBeVisible();
});

Then('the log in form opens with Username and Password fields', async function (this: CustomWorld) {
  await expect(this.auth.logInModal).toBeVisible();
  await expect(this.auth.logInUsername).toBeVisible();
  await expect(this.auth.logInPassword).toBeVisible();
  await expect(this.auth.logInModal.getByText('Username:', { exact: true })).toBeVisible();
  await expect(this.auth.logInModal.getByText('Password:', { exact: true })).toBeVisible();
});

When('I type {string} into the sign up Password field', async function (this: CustomWorld, password: string) {
  await this.auth.signUpPassword.pressSequentially(password);
  this.vars.typedPassword = password;
});

Then('the sign up Password field shows the typed characters masked', async function (this: CustomWorld) {
  await expect(this.auth.signUpPassword).toHaveAttribute('type', 'password');
  await expect(this.auth.signUpPassword).toHaveValue(this.vars.typedPassword as string);
  // The typed text must not be visible anywhere as plain text.
  await expect(this.page.getByText(this.vars.typedPassword as string)).toHaveCount(0);
});

When('I sign up with a new username and the password {string}', async function (this: CustomWorld, password: string) {
  await signUp(this, newUsername(this), password);
});

When(
  'I sign up with the username {string} and the password {string}',
  async function (this: CustomWorld, username: string, password: string) {
    await signUp(this, credential(this, username), credential(this, password));
  },
);

async function signUp(world: CustomWorld, username: string, password: string) {
  await openSignUp(world);
  await world.auth.signUpUsername.fill(username);
  await world.auth.signUpPassword.fill(password);
  world.vars.signedUp = { username, password };
  const before = world.dialogs.length;
  await world.auth.signUpSubmit.click();
  await waitForAnswer(world, before);
}

When(
  'I submit the sign up form twice in quick succession with a new username and the password {string}',
  async function (this: CustomWorld, password: string) {
    await openSignUp(this);
    await this.auth.signUpUsername.fill(newUsername(this));
    await this.auth.signUpPassword.fill(password);
    this.vars.signUpStart = this.dialogs.length;
    await this.auth.signUpSubmit.dblclick();
    await this.page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined);
    await this.page.waitForTimeout(3000);
  },
);

Then(
  'the message {string} has been shown exactly {int} time(s)',
  async function (this: CustomWorld, text: string, times: number) {
    await this.expectMessage(text);
    expect(this.dialogs.filter((d) => d === text).length, `pop-ups seen: ${JSON.stringify(this.dialogs)}`).toBe(times);
  },
);

Then('any other sign up message shown is {string}', async function (this: CustomWorld, expected: string) {
  const others = this.dialogs.slice((this.vars.signUpStart as number) ?? 0).filter((d) => d !== 'Sign up successful.');
  for (const message of others) expect(message, `pop-ups seen: ${JSON.stringify(this.dialogs)}`).toBe(expected);
});

Then('no account was created for the username {string}', async function (this: CustomWorld, username: string) {
  const name = credential(this, username);
  if (!name) return; // An empty username cannot be looked up; the refusal message is the check.
  expect(await accountExists(name), `An account "${name}" was created`).toBe(false);
});

Then(
  'the text {string} does not appear on the page or in the browser console',
  async function (this: CustomWorld, text: string) {
    const pageText = await this.page.evaluate(() => document.documentElement.outerHTML);
    // A password field's value is not part of the HTML, so the typed value in the form does not count.
    expect(pageText.includes(text), `"${text}" appears in the page`).toBe(false);
    const inConsole = this.consoleMessages.filter((m) => m.includes(text));
    expect(inConsole, `"${text}" appears in the browser console`).toEqual([]);
  },
);

// ---------- Log in ----------

When('I log in with the new account', async function (this: CustomWorld) {
  const { username, password } = this.vars.signedUp as { username: string; password: string };
  await logIn(this, username, password);
});

Then('the top menu shows Welcome for the new account', async function (this: CustomWorld) {
  const { username } = this.vars.signedUp as { username: string };
  await expect(this.nav.welcome).toHaveText(`Welcome ${username}`);
  await expect(this.nav.logOut).toBeVisible();
});

When(
  'I log in with the username {string} and the password {string}',
  async function (this: CustomWorld, username: string, password: string) {
    await logIn(this, credential(this, username), credential(this, password));
  },
);

async function logIn(world: CustomWorld, username: string, password: string) {
  if (!(await world.auth.logInModal.isVisible())) await openLogIn(world);
  await world.auth.logInUsername.fill(username);
  await world.auth.logInPassword.fill(password);
  const before = world.dialogs.length;
  await world.auth.logInSubmit.click();
  await waitForAnswer(world, before);
}

Then('the log in form is closed', async function (this: CustomWorld) {
  await expect(this.auth.logInModal).toBeHidden();
});

Then('the message {string} or {string} is shown', async function (this: CustomWorld, first: string, second: string) {
  const pattern = new RegExp(`^(${escape(first)}|${escape(second)})$`);
  await this.expectMessage(pattern);
});

function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

Then('no injected script ran on the page', async function (this: CustomWorld) {
  // The attack input <script>alert(1)</script> would show a pop-up reading "1".
  expect(this.dialogs, 'An injected script showed a pop-up').not.toContain('1');
  expect(await this.page.locator('script:text("alert(1)")').count(), 'The injected script was added to the page').toBe(0);
});

// ---------- Tabs ----------

function tabs(world: CustomWorld): Page[] {
  if (!world.vars.tabs) world.vars.tabs = [world.page];
  return world.vars.tabs as Page[];
}

When('I open the store in a second tab', async function (this: CustomWorld) {
  const all = tabs(this);
  const second = await this.page.context().newPage();
  all.push(second);
  this.usePage(second);
  await this.homePage.open();
  await expect(this.nav.welcome).toBeVisible();
});

When('I switch to tab {int}', async function (this: CustomWorld, n: number) {
  const tab = tabs(this)[n - 1];
  if (!tab) throw new Error(`There is no tab ${n}`);
  await tab.bringToFront();
  this.usePage(tab);
});
