import { Then, When } from '@cucumber/cucumber';
import { PRODUCTS, product, productList, productsIn, type Category } from '../utils/catalogue';
import { expect } from '../utils/expect';
import type { CustomWorld } from './world';

// ---------- Main sections and timing ----------

Then('the promotional carousel is shown', async function (this: CustomWorld) {
  await expect(this.homePage.carousel).toBeVisible();
});

Then('the category menu is shown', async function (this: CustomWorld) {
  await expect(this.homePage.categoriesPanel).toBeVisible();
});

Then('the product grid is shown', async function (this: CustomWorld) {
  await expect(this.homePage.productCards.first()).toBeVisible();
});

When('I time opening the home page until the product grid is visible', async function (this: CustomWorld) {
  const start = Date.now();
  await this.homePage.goto();
  await this.homePage.productCards.first().waitFor({ state: 'visible' });
  this.vars.loadMs = Date.now() - start;
  this.attach(`Home page main content visible after ${this.vars.loadMs} ms`, 'text/plain');
});

Then('the main content was visible within {int} seconds', async function (this: CustomWorld, seconds: number) {
  expect(this.vars.loadMs as number, `Main content took ${this.vars.loadMs} ms`).toBeLessThanOrEqual(seconds * 1000);
});

// ---------- Carousel ----------

Then('the carousel has {int} slide indicators', async function (this: CustomWorld, count: number) {
  await expect(this.homePage.carouselIndicators).toHaveCount(count);
});

Then('selecting the carousel next arrow repeatedly shows {int} different slides', async function (this: CustomWorld, count: number) {
  const seen = new Set<string>();
  const activeSrc = () => this.page.locator('#carouselExampleIndicators .carousel-item.active img').getAttribute('src');
  seen.add((await activeSrc()) ?? '');
  for (let i = 0; i < count + 1; i++) {
    const before = await this.homePage.activeSlideIndex();
    await this.homePage.carouselNext.click();
    await expect.poll(() => this.homePage.activeSlideIndex()).not.toBe(before);
    await this.page.waitForTimeout(700); // slide transition
    seen.add((await activeSrc()) ?? '');
  }
  expect([...seen].length, `Slides seen: ${[...seen].join(', ')}`).toBe(count);
  await expect(this.homePage.carouselSlides).toHaveCount(count);
});

Then('slide {int} is shown and its indicator is active', async function (this: CustomWorld, slide: number) {
  await expect.poll(() => this.homePage.activeSlideIndex(), { message: 'active slide' }).toBe(slide - 1);
  await expect.poll(() => this.homePage.activeIndicatorIndex(), { message: 'active indicator' }).toBe(slide - 1);
});

Then('the carousel moves to the next slide on its own within {int} seconds', async function (this: CustomWorld, seconds: number) {
  const before = await this.homePage.activeSlideIndex();
  // Move the mouse away: the carousel pauses while the pointer is over it.
  await this.page.mouse.move(0, 0);
  await expect
    .poll(() => this.homePage.activeSlideIndex(), { timeout: seconds * 1000, message: 'carousel did not move on its own' })
    .toBe((before + 1) % 3);
});

When('I note the active carousel slide', async function (this: CustomWorld) {
  await this.page.waitForTimeout(700); // let any slide transition finish
  this.vars.slide = await this.homePage.activeSlideIndex();
});

When('I select the carousel next arrow', async function (this: CustomWorld) {
  await this.homePage.carouselNext.click();
});

When('I select the carousel previous arrow', async function (this: CustomWorld) {
  await this.page.waitForTimeout(700);
  await this.homePage.carouselPrev.click();
});

When('I select carousel indicator {int}', async function (this: CustomWorld, n: number) {
  await this.page.waitForTimeout(700);
  await this.homePage.carouselIndicators.nth(n - 1).click();
});

Then('the carousel shows the following slide and its indicator is active', async function (this: CustomWorld) {
  const expected = ((this.vars.slide as number) + 1) % 3;
  await expect.poll(() => this.homePage.activeSlideIndex()).toBe(expected);
  await expect.poll(() => this.homePage.activeIndicatorIndex()).toBe(expected);
});

Then('the carousel shows the previous slide and its indicator is active', async function (this: CustomWorld) {
  const expected = ((this.vars.slide as number) + 2) % 3;
  await expect.poll(() => this.homePage.activeSlideIndex()).toBe(expected);
  await expect.poll(() => this.homePage.activeIndicatorIndex()).toBe(expected);
});

// ---------- Categories ----------

Then('the category menu heading is {string}', async function (this: CustomWorld, heading: string) {
  await expect(this.homePage.categoriesHeader).toHaveText(heading);
});

Then('the category links are exactly {string} in that order', async function (this: CustomWorld, names: string) {
  await expect(this.homePage.categoryLinks).toHaveText(productList(names));
});

When('I select the {string} category', async function (this: CustomWorld, category: Category) {
  await this.homePage.selectCategory(category, productsIn(category));
});

When('I quickly select the {string} category twice', async function (this: CustomWorld, category: Category) {
  await this.homePage.category(category).click();
  await this.homePage.category(category).click();
  await this.page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined);
  await this.page.waitForTimeout(1000);
});

Then('the product grid shows exactly {string}', async function (this: CustomWorld, names: string) {
  const expected = productList(names);
  await expect.poll(async () => (await this.homePage.productNames()).sort()).toEqual([...expected].sort());
});

Then('the product grid shows exactly the {string} products', async function (this: CustomWorld, category: Category) {
  const expected = productsIn(category);
  await expect.poll(async () => (await this.homePage.productNames()).sort()).toEqual([...expected].sort());
});

Then('no {string} or {string} product is shown', async function (this: CustomWorld, a: Category, b: Category) {
  const unwanted = [...productsIn(a), ...productsIn(b)];
  const shown = await this.homePage.productNames();
  expect(shown.filter((n) => unwanted.includes(n))).toEqual([]);
});

When('I set a marker in the page', async function (this: CustomWorld) {
  await this.page.evaluate(() => ((window as unknown as { __noReload: boolean }).__noReload = true));
});

Then('the marker is still set, so the page was not reloaded', async function (this: CustomWorld) {
  const marker = await this.page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload);
  expect(marker).toBe(true);
});

Then('the product grid shows page 1 of all products', async function (this: CustomWorld) {
  const firstNine = PRODUCTS.slice(0, 9).map((p) => p.name);
  await expect.poll(async () => (await this.homePage.productNames()).sort()).toEqual([...firstNine].sort());
  const categories = new Set((await this.homePage.productNames()).map((n) => product(n).category));
  expect(categories.size, 'products from more than one category').toBeGreaterThan(1);
});

// ---------- Product cards ----------

interface CardInfo {
  name: string;
  price: string;
  description: string;
  hasImage: boolean;
}

/** Opens the home page, reads every card on page 1, then selects Next and reads page 2. */
async function allCards(world: CustomWorld): Promise<CardInfo[]> {
  await world.homePage.goto();
  const read = () =>
    world.homePage.productCards.evaluateAll((cards) =>
      cards.map((c) => {
        const img = c.querySelector('img.card-img-top') as HTMLImageElement | null;
        return {
          name: (c.querySelector('.card-title a')?.textContent ?? '').trim(),
          price: (c.querySelector('h5')?.textContent ?? '').trim(),
          description: (c.querySelector('.card-text')?.textContent ?? '').trim(),
          hasImage: !!img && !!img.getAttribute('src'),
        };
      }),
    );
  await world.homePage.waitForProducts();
  const page1 = await read();
  const firstName = page1[0]?.name;
  await world.homePage.next.click();
  await expect.poll(async () => (await world.homePage.productNames())[0]).not.toBe(firstName);
  await world.page.waitForTimeout(500);
  const page2 = await read();
  return [...page1, ...page2];
}

Then('every product card on page 1 and page 2 shows an image, a name, a price and a description', async function (this: CustomWorld) {
  const cards = await allCards(this);
  const incomplete = cards.filter((c) => !c.hasImage || !c.name || !c.price || !c.description).map((c) => c.name || '(no name)');
  expect(incomplete, 'cards missing image, name, price or description').toEqual([]);
  expect(new Set(cards.map((c) => c.name)).size, 'distinct products over both pages').toBe(15);
});

Then('the product card prices are {string}', async function (this: CustomWorld, pairs: string) {
  // Listed products may be on page 1 or page 2 of the grid.
  const cards = await allCards(this);
  for (const pair of pairs.split(';')) {
    const [name, price] = pair.split('=').map((s) => s.trim());
    const card = cards.find((c) => c.name === name);
    expect(card, `"${name}" is not listed on page 1 or page 2`).toBeDefined();
    expect(card!.price, `price of ${name}`).toBe(price);
  }
});

Then('every product price on page 1 and page 2 starts with {string} and matches the catalogue', async function (this: CustomWorld, symbol: string) {
  const cards = await allCards(this);
  const wrong = cards
    .filter((c) => c.price !== `${symbol}${product(c.name).price}`)
    .map((c) => `${c.name}: shown "${c.price}", catalogue ${symbol}${product(c.name).price}`);
  expect(wrong).toEqual([]);
  expect(new Set(cards.map((c) => c.name)).size).toBe(PRODUCTS.length);
});

When('I select the image of {string}', async function (this: CustomWorld, name: string) {
  await this.homePage.cardImage(this.homePage.card(name)).click();
  await this.page.waitForURL(/prod\.html/);
});

When('I select the name of {string}', async function (this: CustomWorld, name: string) {
  await this.homePage.cardName(this.homePage.card(name)).click();
  await this.page.waitForURL(/prod\.html/);
});

/** Number of sentences: text split at ".", "!" or "?" followed by a space or the end. */
function sentenceCount(text: string): number {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .filter((s) => s.trim().length > 0).length;
}

Then('every product description on page 1 and page 2 has {int} to {int} sentences', async function (this: CustomWorld, min: number, max: number) {
  const cards = await allCards(this);
  const wrong = cards
    .map((c) => ({ name: c.name, sentences: sentenceCount(c.description) }))
    .filter((c) => c.sentences < min || c.sentences > max)
    .map((c) => `${c.name}: ${c.sentences} sentences`);
  expect(wrong).toEqual([]);
});

Then('every product description on page 1 and page 2 describes its product', async function (this: CustomWorld) {
  const cards = await allCards(this);
  // A description describes its product when it names the product's brand or model.
  const wrong = cards
    .filter((c) => {
      const words = c.name.toLowerCase().split(/\s+/).filter((w) => w.length > 2 && !/^\d+$/.test(w));
      return !words.some((w) => c.description.toLowerCase().includes(w));
    })
    .map((c) => c.name);
  expect(wrong, 'descriptions that do not mention their product').toEqual([]);
});

// ---------- Paging ----------

Then('the product grid shows {int} products', async function (this: CustomWorld, count: number) {
  await expect(this.homePage.productCards).toHaveCount(count);
});

Then('the Next paging control is shown', async function (this: CustomWorld) {
  await expect(this.homePage.next).toBeVisible();
});

Then('the Next paging control is not shown', async function (this: CustomWorld) {
  await expect(this.homePage.next).toBeHidden();
});

Then('the Previous paging control is shown', async function (this: CustomWorld) {
  await expect(this.homePage.previous).toBeVisible();
});

Then('the Previous paging control is not shown', async function (this: CustomWorld) {
  await expect(this.homePage.previous).toBeHidden();
});

Then('neither Next nor Previous is shown', async function (this: CustomWorld) {
  await expect(this.homePage.next).toBeHidden();
  await expect(this.homePage.previous).toBeHidden();
});

When('I note the products on the page', async function (this: CustomWorld) {
  await this.homePage.waitForProducts();
  this.vars.notedProducts = await this.homePage.productNames();
});

When('I select Next', async function (this: CustomWorld) {
  const first = (await this.homePage.productNames())[0];
  await this.homePage.next.click();
  await expect.poll(async () => (await this.homePage.productNames())[0]).not.toBe(first);
  await this.page.waitForTimeout(500);
});

When('I select Previous', async function (this: CustomWorld) {
  const first = (await this.homePage.productNames())[0];
  await this.homePage.previous.click();
  await expect.poll(async () => (await this.homePage.productNames())[0]).not.toBe(first);
  await this.page.waitForTimeout(500);
});

Then('the product grid shows {int} products, none of them from the noted page', async function (this: CustomWorld, count: number) {
  await expect(this.homePage.productCards).toHaveCount(count);
  const noted = this.vars.notedProducts as string[];
  const repeated = (await this.homePage.productNames()).filter((n) => noted.includes(n));
  expect(repeated, 'products repeated from the earlier page').toEqual([]);
});

Then('the product grid shows the noted products again', async function (this: CustomWorld) {
  const noted = this.vars.notedProducts as string[];
  await expect.poll(async () => (await this.homePage.productNames()).sort()).toEqual([...noted].sort());
});
