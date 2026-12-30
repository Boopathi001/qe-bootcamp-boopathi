import { Then, When } from '@cucumber/cucumber';
import { PRODUCTS, product } from '../utils/catalogue';
import { expect } from '../utils/expect';
import type { CustomWorld } from './world';

Then('the product page shows a large product image', async function (this: CustomWorld) {
  await expect(this.productPage.image).toBeVisible();
  const box = await this.productPage.image.boundingBox();
  expect(box && box.width >= 300, `image is ${box?.width}x${box?.height} px`).toBe(true);
});

Then('the product page shows the name {string}', async function (this: CustomWorld, name: string) {
  await expect(this.productPage.name).toHaveText(name);
});

Then('the product page shows the price {string} with the note {string}', async function (this: CustomWorld, price: string, note: string) {
  await expect(this.productPage.price).toHaveText(`${price} ${note}`);
});

Then('the product page shows a {string} section with the product\'s description', async function (this: CustomWorld, heading: string) {
  await expect(this.productPage.description.locator('strong')).toHaveText(heading);
  const text = ((await this.productPage.description.locator('p').textContent()) ?? '').trim();
  expect(text.length, 'description text').toBeGreaterThan(20);
});

Then('the product page shows an {string} button', async function (this: CustomWorld, label: string) {
  await expect(this.productPage.addToCart).toHaveText(label);
  await expect(this.productPage.addToCart).toBeVisible();
});

Then('every product page shows its catalogue price in US dollars with {string}', async function (this: CustomWorld, note: string) {
  const wrong: string[] = [];
  for (const p of PRODUCTS) {
    await this.productPage.open(p.id);
    await expect(this.productPage.price).toBeVisible();
    const shown = ((await this.productPage.price.textContent()) ?? '').replace(/\s+/g, ' ').trim();
    if (shown !== `$${p.price} ${note}`) wrong.push(`${p.name}: "${shown}", expected "$${p.price} ${note}"`);
  }
  expect(wrong).toEqual([]);
});

When('I note the page address as {string}', async function (this: CustomWorld, label: string) {
  this.vars[`address:${label}`] = this.page.url();
});

When('I open the noted address {string}', async function (this: CustomWorld, label: string) {
  await this.page.goto(this.vars[`address:${label}`] as string);
  await this.page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined);
});

When('I open the noted address {string} in a new browser window', async function (this: CustomWorld, label: string) {
  const address = this.vars[`address:${label}`] as string;
  await this.page.close();
  const context = await this.newContext();
  this.extraContexts.push(context);
  this.usePage(await context.newPage());
  await this.page.goto(address);
});

Then('the product page for {string} is shown with its name, price and description', async function (this: CustomWorld, name: string) {
  await expect(this.productPage.name).toHaveText(name);
  await expect(this.productPage.price).toContainText(`$${product(name).price}`);
  await expect(this.productPage.description.locator('p')).not.toBeEmpty();
});

Then('the noted addresses {string} and {string} are different', async function (this: CustomWorld, a: string, b: string) {
  expect(this.vars[`address:${a}`]).not.toBe(this.vars[`address:${b}`]);
});

When('I time opening the product page for {string} until its name, price and Add to cart are visible', async function (this: CustomWorld, name: string) {
  const start = Date.now();
  await this.productPage.gotoId(product(name).id);
  await this.productPage.name.waitFor({ state: 'visible' });
  await this.productPage.price.waitFor({ state: 'visible' });
  await this.productPage.addToCart.waitFor({ state: 'visible' });
  this.vars.loadMs = Date.now() - start;
  this.attach(`Product page main content visible after ${this.vars.loadMs} ms`, 'text/plain');
});

// ---------- Unknown products ----------

When('I open product ID {string}', async function (this: CustomWorld, id: string) {
  const response = await this.page.goto(`/prod.html?idp_=${id}`);
  this.vars.pageStatus = response?.status();
  await this.page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined);
});

Then('the page shows {string}', async function (this: CustomWorld, text: string) {
  await expect(this.page.getByText(text)).toBeVisible();
});

Then('no price is shown', async function (this: CustomWorld) {
  await expect(this.productPage.price).toBeHidden();
  await expect(this.page.locator('#tbodyid').getByText(/\$\d/)).toHaveCount(0);
});

Then('no Add to cart button is shown', async function (this: CustomWorld) {
  await expect(this.page.getByText('Add to cart')).toHaveCount(0);
});

Then('no error page is shown', async function (this: CustomWorld) {
  expect(this.vars.pageStatus as number, 'HTTP status of the page').toBeLessThan(400);
  await expect(this.page.getByText(/error|exception|not found/i)).toHaveCount(0);
});

When('I select the link back to the store', async function (this: CustomWorld) {
  await this.page.locator('#tbodyid a, .container a').filter({ hasText: /store|home|shop/i }).first().click();
  await this.page.waitForLoadState('domcontentloaded');
});
