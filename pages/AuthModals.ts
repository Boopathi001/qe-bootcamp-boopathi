import { type Locator, type Page } from '@playwright/test';
import locators from '../locators/AuthModals.json';

/** The Sign up and Log in forms opened from the top menu. */
export class AuthModals {
  readonly page: Page;
  readonly signUpModal: Locator;
  readonly signUpUsername: Locator;
  readonly signUpPassword: Locator;
  readonly signUpSubmit: Locator;
  readonly logInModal: Locator;
  readonly logInUsername: Locator;
  readonly logInPassword: Locator;
  readonly logInSubmit: Locator;

  constructor(page: Page) {
    this.page = page;
    this.signUpModal = page.locator(locators.signUpModal);
    this.signUpUsername = page.locator(locators.signUpUsername);
    this.signUpPassword = page.locator(locators.signUpPassword);
    this.signUpSubmit = page.locator(locators.signUpSubmit);
    this.logInModal = page.locator(locators.logInModal);
    this.logInUsername = page.locator(locators.logInUsername);
    this.logInPassword = page.locator(locators.logInPassword);
    this.logInSubmit = page.locator(locators.logInSubmit);
  }
}
