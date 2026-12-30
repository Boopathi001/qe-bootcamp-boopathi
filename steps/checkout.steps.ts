import { Then, When, type DataTable } from '@cucumber/cucumber';
import type { OrderDetails, OrderField } from '../pages/OrderModal';
import { expect } from '../utils/expect';
import type { CustomWorld } from './world';

/** Order form field for a label used in the feature files. */
const FIELDS: Record<string, OrderField> = {
  name: 'name',
  country: 'country',
  city: 'city',
  'credit card': 'card',
  card: 'card',
  month: 'month',
  year: 'year',
};

function field(label: string): OrderField {
  const f = FIELDS[label.trim().toLowerCase()];
  if (!f) throw new Error(`Unknown order form field "${label}". Known: ${Object.keys(FIELDS).join(', ')}`);
  return f;
}

/** Works out the value tokens used in the feature files. */
export function resolveValue(raw: string): string {
  const value = raw.trim();
  const now = new Date();
  const thisYear = now.getFullYear();
  const lengthMatch = /^(\d+) characters$/.exec(value);
  if (lengthMatch) {
    const n = Number(lengthMatch[1]);
    return ('Alexandra Morgan ' + 'abcdefghij'.repeat(10)).slice(0, n);
  }
  switch (value) {
    case '(empty)':
      return '';
    case 'next year':
      return String(thisYear + 1);
    case 'current year':
      return String(thisYear);
    case 'last year':
      return String(thisYear - 1);
    case 'current month':
      return String(now.getMonth() + 1);
    case 'last month':
      return String(now.getMonth() === 0 ? 12 : now.getMonth());
    default:
      // A value written in double quotes keeps leading/trailing spaces.
      return /^".*"$/.test(value) ? value.slice(1, -1) : value;
  }
}

const VALID_ORDER: OrderDetails = { name: 'Alex Morgan', card: '4111111111111111', month: '12', year: resolveValue('next year') };

/** Waits briefly for the store to respond to Purchase. */
async function afterPurchase(world: CustomWorld) {
  const before = world.dialogs.length;
  await expect
    .poll(async () => (await world.order.isConfirmed()) || world.dialogs.length > before, { timeout: 5000 })
    .toBe(true)
    .catch(() => undefined);
  await world.page.waitForTimeout(500);
}

async function placeOrder(world: CustomWorld, details: OrderDetails) {
  await world.cartPage.open();
  await world.cartPage.placeOrder.click();
  await world.order.fields.name.waitFor({ state: 'visible' });
  await world.order.fill(details);
  world.vars.order = details;
  await world.order.purchase.click();
  await expect(world.order.confirmationTitle).toHaveText('Thank you for your purchase!');
}

/** The confirmation text, one detail per line ("Id: ...", "Amount: ...", ...). */
async function confirmationText(world: CustomWorld): Promise<string> {
  await expect(world.order.confirmationText).toBeVisible();
  return (await world.order.confirmationText.innerText()).trim();
}

// ---------- Order form ----------

When('I select Place Order', async function (this: CustomWorld) {
  await this.cartPage.placeOrder.click();
  await this.order.fields.name.waitFor({ state: 'visible' });
});

When('I try to select Place Order', async function (this: CustomWorld) {
  await this.cartPage.placeOrder.click({ force: true, timeout: 5000 }).catch(() => undefined);
  await this.page.waitForTimeout(1000);
});

Then('no order form opens', async function (this: CustomWorld) {
  await expect(this.order.modal).toBeHidden();
});

Then('the Place Order button is disabled', async function (this: CustomWorld) {
  await this.cartPage.settle();
  await expect(this.cartPage.placeOrder).toBeDisabled();
});

Then('the Place Order button is enabled', async function (this: CustomWorld) {
  await expect(this.cartPage.placeOrder).toBeEnabled();
});

Then('the order form opens showing the order total {int}', async function (this: CustomWorld, total: number) {
  await expect(this.order.modal).toBeVisible();
  await expect(this.order.total).toHaveText(new RegExp(`\\b${total}\\b`));
});

Then('the order form shows the fields {string}, each with a visible label', async function (this: CustomWorld, labels: string) {
  for (const label of labels.split(',').map((s) => s.trim())) {
    await expect(this.order.fields[field(label)]).toBeVisible();
    await expect(this.order.modal.locator('label', { hasText: new RegExp(`^\\s*${label}:?\\s*$`, 'i') })).toBeVisible();
  }
});

Then('the order form shows the Purchase and Close buttons', async function (this: CustomWorld) {
  await expect(this.order.purchase).toBeVisible();
  await expect(this.order.close).toBeVisible();
});

When('I fill in the order form with:', async function (this: CustomWorld, table: DataTable) {
  const details: OrderDetails = { ...((this.vars.order as OrderDetails) ?? {}) };
  for (const [label, value] of table.raw()) details[field(label)] = resolveValue(value);
  for (const [label, value] of table.raw()) await this.order.fields[field(label)].fill(resolveValue(value));
  this.vars.order = details;
});

When('I select Purchase', async function (this: CustomWorld) {
  await this.order.purchase.click();
  await afterPurchase(this);
});

When('I select Purchase twice in quick succession', async function (this: CustomWorld) {
  await this.order.purchase.dblclick();
  await afterPurchase(this);
  await this.page.waitForTimeout(1500);
});

When('I select Close on the order form', async function (this: CustomWorld) {
  await this.order.close.click();
  await expect(this.order.modal).toBeHidden();
});

Then('the order form is closed and the cart is shown', async function (this: CustomWorld) {
  await expect(this.order.modal).toBeHidden();
  await expect(this.page).toHaveURL(/cart\.html/);
  await expect(this.cartPage.productsHeading).toBeVisible();
});

Then('no order was placed', async function (this: CustomWorld) {
  await expect(this.order.confirmation).toBeHidden();
});

Then('the order is placed and the confirmation is shown', async function (this: CustomWorld) {
  await expect(this.order.confirmationTitle, `Pop-ups seen: ${JSON.stringify(this.dialogs)}`).toHaveText('Thank you for your purchase!');
});

Then('the order is not placed', async function (this: CustomWorld) {
  expect(await this.order.isConfirmed(), 'an order confirmation was shown, so the order was placed').toBe(false);
});

Then('the form names {string} as the field to fix', async function (this: CustomWorld, label: string) {
  const name = label.replace(/\s+/g, '').toLowerCase();
  const mentions = (text: string) => text.replace(/\s+/g, '').toLowerCase().includes(name);
  const onPage = ((await this.order.modal.innerText().catch(() => '')) ?? '')
    .split('\n')
    .filter((line) => !/^\s*(name|country|city|credit card|month|year|total).*:\s*$/i.test(line) && /please|invalid|required|must|error|enter|fix/i.test(line));
  const messages = [...this.dialogs, ...onPage];
  expect(messages.some(mentions), `No message names "${label}". Messages seen: ${JSON.stringify(messages)}`).toBe(true);
});

Then('an error message is shown on the page next to the {string} field', async function (this: CustomWorld, label: string) {
  const input = this.order.fields[field(label)];
  const error = await input.evaluate((el) => {
    const describedBy = el.getAttribute('aria-describedby');
    const described = describedBy ? document.getElementById(describedBy) : null;
    if (described && (described as HTMLElement).offsetParent && described.textContent?.trim()) return described.textContent.trim();
    const group = el.closest('.form-group');
    const texts = [...(group?.querySelectorAll('*') ?? [])]
      .filter((n) => n !== el && (n as HTMLElement).offsetParent && n.tagName !== 'LABEL' && n.children.length === 0)
      .map((n) => (n.textContent ?? '').trim())
      .filter(Boolean);
    return texts[0] ?? '';
  });
  expect(error, `No error message next to the ${label} field`).not.toBe('');
});

Then('the order form still holds the typed {string}', async function (this: CustomWorld, labels: string) {
  const typed = this.vars.order as OrderDetails;
  for (const label of labels.split(',').map((s) => s.trim())) {
    const f = field(label);
    await expect(this.order.fields[f], `${label} field`).toHaveValue(typed[f] ?? '');
  }
});

Then('an error naming the {string} field is announced to assistive technology', async function (this: CustomWorld, label: string) {
  const name = label.toLowerCase();
  const inDialog = this.dialogs.some((d) => d.toLowerCase().includes(name));
  const inLiveRegion = await this.page
    .locator('[role="alert"], [aria-live="assertive"], [aria-live="polite"]')
    .filter({ hasText: new RegExp(label, 'i') })
    .count();
  expect(inDialog || inLiveRegion > 0, `No announced error names "${label}". Pop-ups: ${JSON.stringify(this.dialogs)}`).toBe(true);
});

// ---------- Placing an order ----------

When('I place an order with valid details', async function (this: CustomWorld) {
  await placeOrder(this, VALID_ORDER);
});

When('I place an order with the card {string}', async function (this: CustomWorld, card: string) {
  await placeOrder(this, { ...VALID_ORDER, card });
});

When('I select OK on the confirmation', async function (this: CustomWorld) {
  await this.order.confirmationOk.click();
  await this.page.waitForURL(/index\.html/);
  await this.homePage.waitForProducts();
});

Then('one confirmation is shown with one order number', async function (this: CustomWorld) {
  await expect(this.order.confirmation).toHaveCount(1);
  const first = await confirmationText(this);
  await this.page.waitForTimeout(2000);
  const later = await confirmationText(this);
  const ids = later.match(/Id:\s*\d+/g) ?? [];
  expect(ids.length, 'order numbers shown').toBe(1);
  expect(later, 'the order number changed, so a second order was placed').toBe(first);
});

Then('no order confirmation is shown', async function (this: CustomWorld) {
  await this.page.waitForTimeout(1000);
  expect(await this.order.isConfirmed()).toBe(false);
});

// ---------- Confirmation details ----------

Then('the confirmation heading is {string}', async function (this: CustomWorld, heading: string) {
  await expect(this.order.confirmationTitle).toHaveText(heading);
});

Then('the confirmation shows an order number', async function (this: CustomWorld) {
  expect(await confirmationText(this)).toMatch(/Id:\s*\d+/);
});

Then('the confirmation shows the amount {string}', async function (this: CustomWorld, amount: string) {
  expect(await confirmationText(this)).toMatch(new RegExp(`Amount:\\s*${amount.replace(/\s+/g, '\\s*')}`));
});

Then('the confirmation shows the card as {string}', async function (this: CustomWorld, masked: string) {
  const text = await confirmationText(this);
  const shown = /Card Number:\s*(.*)/.exec(text)?.[1]?.trim();
  expect(shown, 'card number on the confirmation').toBe(masked);
});

Then('the confirmation shows the name {string}', async function (this: CustomWorld, name: string) {
  const text = await confirmationText(this);
  expect(/Name:\s*(.*)/.exec(text)?.[1]?.trim()).toBe(name);
});

Then('the confirmation shows today\'s date as DD\\/MM\\/YYYY', async function (this: CustomWorld) {
  const now = new Date();
  const expected = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
  const text = await confirmationText(this);
  expect(/Date:\s*(.*)/.exec(text)?.[1]?.trim(), "date on the confirmation (today, DD/MM/YYYY)").toBe(expected);
});

Then('the page does not contain {string}', async function (this: CustomWorld, text: string) {
  const content = await this.page.content();
  const visible = await this.page.locator('body').innerText();
  expect(visible.includes(text) || content.includes(text), `"${text}" appears on the page`).toBe(false);
});

Then('the confirmation shows only the last four digits {string} of the card {string}', async function (this: CustomWorld, lastFour: string, card: string) {
  const text = await confirmationText(this);
  const shown = /Card Number:\s*(.*)/.exec(text)?.[1]?.trim() ?? '';
  expect(shown.endsWith(lastFour), `card shown as "${shown}"`).toBe(true);
  const visibleDigits = shown.replace(/\D/g, '');
  expect(visibleDigits, `card shown as "${shown}": only the last four digits may be visible`).toBe(lastFour);
  expect(shown).not.toContain(card);
});
