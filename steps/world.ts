import { setWorldConstructor, World, type IWorldOptions } from '@cucumber/cucumber';
import type { Browser, BrowserContext, Page } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { config } from '../utils/config';
import { getTestData } from '../utils/testData';

export const VIDEO_TEMP_DIR = 'reports/videos/.tmp';

/** Per-scenario state: a fresh browser context, page, page objects and test data. */
export class CustomWorld extends World {
  context!: BrowserContext;
  page!: Page;
  homePage!: HomePage;

  featureUri = '';
  scenarioName = '';

  constructor(options: IWorldOptions) {
    super(options);
  }

  async init(browser: Browser, featureUri: string, scenarioName: string) {
    this.featureUri = featureUri;
    this.scenarioName = scenarioName;
    this.context = await browser.newContext({
      baseURL: config.baseUrl,
      // Recorded to a temp folder; hooks.ts keeps or deletes each video after the scenario.
      ...(config.video !== 'off' && { recordVideo: { dir: VIDEO_TEMP_DIR } }),
    });
    this.context.setDefaultNavigationTimeout(config.timeouts.navigation);
    this.context.setDefaultTimeout(config.timeouts.action);
    this.page = await this.context.newPage();
    this.homePage = new HomePage(this.page);
  }

  /** This scenario's entry from testdata/<feature>.json. Loaded on first use. */
  testData<T = Record<string, unknown>>(): T {
    return getTestData<T>(this.featureUri, this.scenarioName);
  }
}

setWorldConstructor(CustomWorld);
