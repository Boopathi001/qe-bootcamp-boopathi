import { type Locator, type Page } from '@playwright/test';
import locators from '../locators/HomePage.json';

export class HomePage {
  readonly page: Page;
  /** Left sidebar holding the category links. */
  readonly categoriesPanel: Locator;
  readonly categoriesHeader: Locator;
  /** The category links under the header (Phones, Laptops, Monitors). */
  readonly categoryLinks: Locator;
  readonly carousel: Locator;
  readonly carouselSlides: Locator;
  readonly carouselIndicators: Locator;
  readonly carouselNext: Locator;
  readonly carouselPrev: Locator;
  readonly productGrid: Locator;
  readonly productCards: Locator;
  readonly next: Locator;
  readonly previous: Locator;

  constructor(page: Page) {
    this.page = page;
    this.categoriesPanel = page.locator(locators.categoriesPanel);
    this.categoriesHeader = this.categoriesPanel.locator(locators.categoriesHeader);
    // All category links share the same (non-unique) id "itemc", so the
    // locator selects them by their onclick handler instead of the id.
    this.categoryLinks = this.categoriesPanel.locator(locators.categoryLinks);
    this.carousel = page.locator(locators.carousel);
    this.carouselSlides = page.locator(locators.carouselSlides);
    this.carouselIndicators = page.locator(locators.carouselIndicators);
    this.carouselNext = page.locator(locators.carouselNext);
    this.carouselPrev = page.locator(locators.carouselPrev);
    this.productGrid = page.locator(locators.productGrid);
    this.productCards = page.locator(locators.productCards);
    this.next = page.locator(locators.next);
    this.previous = page.locator(locators.previous);
  }

  async goto() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
  }

  /** Opens the home page and waits until the product grid is filled. */
  async open() {
    await this.goto();
    await this.waitForProducts();
  }

  async waitForProducts() {
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  /** The category link whose text is exactly `name`. */
  category(name: string): Locator {
    return this.categoryLinks.filter({ hasText: new RegExp(`^\\s*${escapeRegExp(name)}\\s*$`) });
  }

  /**
   * Selects a category and waits until the grid shows that category's
   * products (the grid is replaced in place, without a page load).
   */
  async selectCategory(name: string, expectedNames: string[]) {
    await this.category(name).click();
    await this.page.waitForFunction(
      (names) => {
        const shown = [...document.querySelectorAll('#tbodyid .card-title a')].map((a) => (a.textContent ?? '').trim());
        return shown.length === names.length && names.every((n) => shown.includes(n));
      },
      expectedNames,
      { timeout: 15000 },
    ).catch(() => undefined); // the assertion step reports what is actually shown
  }

  card(name: string): Locator {
    return this.productCards.filter({ has: this.page.locator(locators.cardName, { hasText: name }) }).first();
  }

  cardName(card: Locator): Locator {
    return card.locator(locators.cardName);
  }

  cardImage(card: Locator): Locator {
    return card.locator(locators.cardImage);
  }

  cardPrice(card: Locator): Locator {
    return card.locator(locators.cardPrice);
  }

  cardDescription(card: Locator): Locator {
    return card.locator(locators.cardDescription);
  }

  /** Names of the products currently in the grid, trimmed. */
  async productNames(): Promise<string[]> {
    const names = await this.productGrid.locator(locators.cardName).allTextContents();
    return names.map((n) => n.trim());
  }

  /** Index (0-based) of the carousel slide currently shown. */
  async activeSlideIndex(): Promise<number> {
    return this.page.evaluate(() =>
      [...document.querySelectorAll('#carouselExampleIndicators .carousel-item')].findIndex((s) =>
        s.classList.contains('active'),
      ),
    );
  }

  /** Index (0-based) of the indicator marked active. */
  async activeIndicatorIndex(): Promise<number> {
    return this.page.evaluate(() =>
      [...document.querySelectorAll('#carouselExampleIndicators .carousel-indicators li')].findIndex((s) =>
        s.classList.contains('active'),
      ),
    );
  }
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
