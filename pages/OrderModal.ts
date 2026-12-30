import { type Locator, type Page } from '@playwright/test';
import locators from '../locators/OrderModal.json';

export interface OrderDetails {
  name?: string;
  country?: string;
  city?: string;
  card?: string;
  month?: string;
  year?: string;
}

export type OrderField = keyof OrderDetails;

/** The Place order form on the cart page, and the confirmation shown after Purchase. */
export class OrderModal {
  readonly page: Page;
  readonly modal: Locator;
  readonly total: Locator;
  readonly fields: Record<OrderField, Locator>;
  readonly errors: Locator;
  readonly purchase: Locator;
  readonly close: Locator;
  readonly confirmation: Locator;
  readonly confirmationTitle: Locator;
  readonly confirmationText: Locator;
  readonly confirmationOk: Locator;

  constructor(page: Page) {
    this.page = page;
    this.modal = page.locator(locators.modal);
    this.total = page.locator(locators.total);
    this.fields = {
      name: page.locator(locators.name),
      country: page.locator(locators.country),
      city: page.locator(locators.city),
      card: page.locator(locators.card),
      month: page.locator(locators.month),
      year: page.locator(locators.year),
    };
    this.errors = page.locator(locators.errors);
    this.purchase = page.locator(locators.purchase);
    this.close = page.locator(locators.close);
    this.confirmation = page.locator(locators.confirmation);
    this.confirmationTitle = page.locator(locators.confirmationTitle);
    this.confirmationText = page.locator(locators.confirmationText);
    this.confirmationOk = page.locator(locators.confirmationOk);
  }

  async fill(details: OrderDetails) {
    for (const [field, value] of Object.entries(details) as [OrderField, string | undefined][]) {
      if (value !== undefined) await this.fields[field].fill(value);
    }
  }

  /** True when the "Thank you for your purchase!" confirmation is shown. */
  async isConfirmed(): Promise<boolean> {
    return this.confirmationTitle.filter({ hasText: 'Thank you for your purchase!' }).isVisible();
  }
}
