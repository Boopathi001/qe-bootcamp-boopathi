import { type Locator, type Page } from '@playwright/test';
import locators from '../locators/HomePage.json';

export class HomePage {
  readonly page: Page;
  /** Left sidebar holding the category links. */
  readonly categoriesPanel: Locator;
  readonly categoriesHeader: Locator;
  /** The category links under the header (Phones, Laptops, Monitors). */
  readonly categoryLinks: Locator;

  constructor(page: Page) {
    this.page = page;
    this.categoriesPanel = page.locator(locators.categoriesPanel);
    this.categoriesHeader = this.categoriesPanel.locator(locators.categoriesHeader);
    // All category links share the same (non-unique) id "itemc", so the
    // locator selects them by their onclick handler instead of the id.
    this.categoryLinks = this.categoriesPanel.locator(locators.categoryLinks);
  }

  async goto() {
    await this.page.goto('/');
  }

  /** The category link whose text is exactly `name`. */
  category(name: string): Locator {
    return this.categoryLinks.filter({ hasText: new RegExp(`^\\s*${escapeRegExp(name)}\\s*$`) });
  }
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
