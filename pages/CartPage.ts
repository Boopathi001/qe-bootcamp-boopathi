import { type Locator, type Page } from '@playwright/test';
import locators from '../locators/CartPage.json';

export interface CartRow {
  name: string;
  price: string;
  hasPicture: boolean;
  hasDelete: boolean;
}

export class CartPage {
  readonly page: Page;
  readonly productsHeading: Locator;
  readonly totalHeading: Locator;
  readonly rows: Locator;
  readonly total: Locator;
  readonly placeOrder: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productsHeading = page.locator(locators.productsHeading);
    this.totalHeading = page.locator(locators.totalHeading);
    this.rows = page.locator(locators.rows);
    this.total = page.locator(locators.total);
    this.placeOrder = page.locator(locators.placeOrder);
  }

  /** Opens the cart page and waits until every item in the cart is listed. */
  async open() {
    const cart = this.cartResponse();
    await this.page.goto('/cart.html', { waitUntil: 'domcontentloaded' });
    await this.settle(await cart);
  }

  /** The number of items the store reports in the next /viewcart answer, or undefined if none came. */
  cartResponse(): Promise<number | undefined> {
    return this.page
      .waitForResponse((r) => r.url().includes('/viewcart'), { timeout: 20000 })
      .then(async (r) => ((await r.json()) as { Items?: unknown[] }).Items?.length ?? 0)
      .catch(() => undefined);
  }

  /**
   * Waits until the cart lists `expected` rows (each row needs its own product
   * request), or, when the count is unknown, until the row count stops changing.
   */
  async settle(expected?: number) {
    if (expected !== undefined) {
      await this.page
        .waitForFunction((n) => document.querySelectorAll('#tbodyid tr').length >= n, expected, { timeout: 20000 })
        .catch(() => undefined);
      await this.page.waitForTimeout(300);
      return;
    }
    let last = -1;
    for (let i = 0; i < 12; i++) {
      const count = await this.rows.count();
      if (count === last && count > 0) break;
      last = count;
      await this.page.waitForTimeout(500);
    }
  }

  row(name: string): Locator {
    return this.rows.filter({ has: this.page.locator('td:nth-child(2)', { hasText: name }) });
  }

  async items(): Promise<CartRow[]> {
    return this.rows.evaluateAll((trs) =>
      trs.map((tr) => {
        const cells = tr.querySelectorAll('td');
        return {
          name: (cells[1]?.textContent ?? '').trim(),
          price: (cells[2]?.textContent ?? '').trim(),
          hasPicture: !!cells[0]?.querySelector('img'),
          hasDelete: /delete/i.test(cells[3]?.textContent ?? ''),
        };
      }),
    );
  }

  async names(): Promise<string[]> {
    return (await this.items()).map((r) => r.name);
  }

  /** Total as shown, e.g. "1460" (empty when the cart is empty). */
  async totalText(): Promise<string> {
    return ((await this.total.textContent()) ?? '').trim();
  }

  /** Selects Delete on the first row for `name` and waits for the cart to update. */
  async delete(name: string) {
    // The store deletes the item, then reloads the cart page, which asks for the cart again.
    const reloaded = this.cartResponse();
    await this.row(name).first().locator('a', { hasText: 'Delete' }).click();
    const count = await reloaded;
    await this.settle(count);
  }
}
