import { type Locator, type Page } from '@playwright/test';
import locators from '../locators/ProductPage.json';

export class ProductPage {
  readonly page: Page;
  readonly name: Locator;
  readonly price: Locator;
  readonly description: Locator;
  readonly image: Locator;
  readonly addToCart: Locator;

  constructor(page: Page) {
    this.page = page;
    this.name = page.locator(locators.name);
    this.price = page.locator(locators.price);
    this.description = page.locator(locators.description);
    this.image = page.locator(locators.image);
    this.addToCart = page.locator(locators.addToCart);
  }

  /** Opens prod.html?idp_=<id>. `id` is passed through as typed, so invalid IDs can be tested. */
  async gotoId(id: string | number) {
    await this.page.goto(`/prod.html?idp_=${id}`, { waitUntil: 'domcontentloaded' });
  }

  /** Opens a product page and waits until its name is shown. */
  async open(id: number) {
    await this.gotoId(id);
    await this.name.waitFor({ state: 'visible' });
  }
}
