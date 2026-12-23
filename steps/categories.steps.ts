import { Given, Then } from '@cucumber/cucumber';
import { expect } from '../utils/expect';
import type { CustomWorld } from './world';

/** Shape of a scenario entry in testdata/categories.json. */
interface CategoriesData {
  pageTitle: string;
  categoriesHeader: string;
  categories: string[];
}

Given('I launch the Demoblaze store', async function (this: CustomWorld) {
  await this.homePage.goto();
});

Then('the page title should be as expected', async function (this: CustomWorld) {
  const { pageTitle } = this.testData<CategoriesData>();
  await expect(this.page).toHaveTitle(pageTitle);
});

Then('the categories section should be displayed', async function (this: CustomWorld) {
  const { categoriesHeader } = this.testData<CategoriesData>();
  await expect(this.homePage.categoriesHeader).toBeVisible();
  await expect(this.homePage.categoriesHeader).toHaveText(categoriesHeader);
});

Then('the expected product categories should be displayed in order', async function (this: CustomWorld) {
  const { categories } = this.testData<CategoriesData>();
  await expect(this.homePage.categoryLinks).toHaveText(categories);
  for (const name of categories) {
    await expect(this.homePage.category(name)).toBeVisible();
  }
});
