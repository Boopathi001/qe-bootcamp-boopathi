import { type Locator, type Page } from '@playwright/test';
import locators from '../locators/NavBar.json';

/** The top menu shown on every page. */
export class NavBar {
  readonly page: Page;
  readonly menu: Locator;
  readonly logo: Locator;
  readonly home: Locator;
  readonly contact: Locator;
  readonly aboutUs: Locator;
  readonly cart: Locator;
  readonly logIn: Locator;
  readonly logOut: Locator;
  readonly welcome: Locator;
  readonly signUp: Locator;

  constructor(page: Page) {
    this.page = page;
    this.menu = page.locator(locators.menu);
    this.logo = page.locator(locators.logo);
    this.home = page.locator(locators.home);
    this.contact = page.locator(locators.contact);
    this.aboutUs = page.locator(locators.aboutUs);
    this.cart = page.locator(locators.cart);
    this.logIn = page.locator(locators.logIn);
    this.logOut = page.locator(locators.logOut);
    this.welcome = page.locator(locators.welcome);
    this.signUp = page.locator(locators.signUp);
  }

  /** Text of every visible menu item, in order (the logo is not a menu item). */
  async visibleItems(): Promise<string[]> {
    const items = await this.menu.locator('.nav-link').evaluateAll((links) =>
      links
        .filter((l) => (l as HTMLElement).offsetParent !== null && getComputedStyle(l).display !== 'none')
        .map((l) => (l.textContent ?? '').replace(/\(current\)/, '').trim()),
    );
    return items.filter(Boolean);
  }
}
