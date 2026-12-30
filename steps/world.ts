import { setWorldConstructor, World, type IWorldOptions } from '@cucumber/cucumber';
import type { Browser, BrowserContext, BrowserContextOptions, Page } from '@playwright/test';
import { AuthModals } from '../pages/AuthModals';
import { CartPage } from '../pages/CartPage';
import { HomePage } from '../pages/HomePage';
import { InfoModals } from '../pages/InfoModals';
import { NavBar } from '../pages/NavBar';
import { OrderModal } from '../pages/OrderModal';
import { ProductPage } from '../pages/ProductPage';
import { addToAccountCart, loginToken, type TestUser } from '../utils/api';
import { product } from '../utils/catalogue';
import { config } from '../utils/config';
import { expect } from '../utils/expect';
import { getTestData } from '../utils/testData';

export const VIDEO_TEMP_DIR = 'reports/videos/.tmp';

/** Per-scenario state: a fresh browser context, page, page objects and test data. */
export class CustomWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;

  homePage!: HomePage;
  nav!: NavBar;
  productPage!: ProductPage;
  cartPage!: CartPage;
  order!: OrderModal;
  auth!: AuthModals;
  info!: InfoModals;

  /** Text of every browser pop-up (alert/confirm) seen in this scenario, in order. Pop-ups are accepted. */
  dialogs: string[] = [];
  /** Browser console output seen in this scenario. */
  consoleMessages: string[] = [];
  /** Extra contexts opened by a scenario (second browser, other device). Closed after the scenario. */
  extraContexts: BrowserContext[] = [];

  /** The registered test account for this scenario (created on demand). */
  user?: TestUser;
  /** A second registered account, for scenarios that need two. */
  secondUser?: TestUser;
  /** Values a scenario keeps between steps (addresses, timings, ...). */
  vars: Record<string, unknown> = {};

  /** Pages whose pop-ups and console output are already being recorded. */
  private listening = new WeakSet<Page>();

  featureUri = '';
  scenarioName = '';

  constructor(options: IWorldOptions) {
    super(options);
  }

  /**
   * Every store page streams the About us video (HLS) in the background. It is
   * blocked unless the scenario is tagged @video, so the other scenarios do not
   * download a video stream they never use.
   */
  allowVideo = false;

  async init(browser: Browser, featureUri: string, scenarioName: string, tags: string[] = []) {
    this.browser = browser;
    this.allowVideo = tags.includes('@video');
    this.featureUri = featureUri;
    this.scenarioName = scenarioName;
    this.context = await this.newContext({
      // Recorded to a temp folder; hooks.ts keeps or deletes each video after the scenario.
      ...(config.video !== 'off' && { recordVideo: { dir: VIDEO_TEMP_DIR } }),
    });
    this.usePage(await this.context.newPage());
  }

  /** A new browser context with the run's base URL and timeouts. */
  async newContext(options: BrowserContextOptions = {}): Promise<BrowserContext> {
    const context = await this.browser.newContext({ baseURL: config.baseUrl, ...options });
    context.setDefaultNavigationTimeout(config.timeouts.navigation);
    context.setDefaultTimeout(config.timeouts.action);
    if (!this.allowVideo) await context.route(/\.(m3u8|ts)(\?.*)?$/, (route) => route.abort());
    return context;
  }

  /** Makes `page` the scenario's current page and rebuilds the page objects on it. */
  usePage(page: Page) {
    this.page = page;
    this.homePage = new HomePage(page);
    this.nav = new NavBar(page);
    this.productPage = new ProductPage(page);
    this.cartPage = new CartPage(page);
    this.order = new OrderModal(page);
    this.auth = new AuthModals(page);
    this.info = new InfoModals(page);
    if (this.listening.has(page)) return;
    this.listening.add(page);
    page.on('dialog', async (dialog) => {
      this.dialogs.push(dialog.message());
      await dialog.accept().catch(() => undefined);
    });
    page.on('console', (msg) => this.consoleMessages.push(msg.text()));
  }

  /** This scenario's entry from testdata/<feature>.json. Loaded on first use. */
  testData<T = Record<string, unknown>>(): T {
    return getTestData<T>(this.featureUri, this.scenarioName);
  }

  /** The scenario's registered user; fails if no "a registered user exists" step ran. */
  get registeredUser(): TestUser {
    if (!this.user) throw new Error('No registered user: add "Given a registered user exists" to the scenario');
    return this.user;
  }

  // ---------- Messages ----------

  /**
   * Waits until `text` is shown to the shopper, either in a browser pop-up or
   * as visible text on the page. Returns where it was found, or undefined.
   */
  async findMessage(text: string | RegExp, timeout = config.timeouts.expect): Promise<'dialog' | 'page' | undefined> {
    const matches = (s: string) => (typeof text === 'string' ? s.trim() === text : text.test(s));
    const deadline = Date.now() + timeout;
    do {
      if (this.dialogs.some(matches)) return 'dialog';
      const onPage =
        typeof text === 'string'
          ? this.page.getByText(text, { exact: true })
          : this.page.getByText(text);
      if (await onPage.first().isVisible().catch(() => false)) return 'page';
      await this.page.waitForTimeout(250);
    } while (Date.now() < deadline);
    return undefined;
  }

  async expectMessage(text: string | RegExp, timeout?: number) {
    const where = await this.findMessage(text, timeout);
    expect(
      where,
      `Expected the message ${JSON.stringify(String(text))} to be shown. Pop-ups seen: ${JSON.stringify(this.dialogs)}`,
    ).toBeDefined();
  }

  // ---------- Accounts ----------

  /** Logs `user` in through the Log in form on the current page. */
  async logInViaUi(user: TestUser) {
    await this.nav.logIn.click();
    await this.auth.logInUsername.waitFor({ state: 'visible' });
    await this.auth.logInUsername.fill(user.username);
    await this.auth.logInPassword.fill(user.password);
    await this.auth.logInSubmit.click();
    await expect(this.nav.welcome).toHaveText(`Welcome ${user.username}`);
  }

  /** Puts `user`'s session cookie in `context` (no UI), as the site does after a log in. */
  async logInViaCookie(user: TestUser, context: BrowserContext = this.context) {
    const token = await loginToken(user);
    await context.addCookies([{ name: 'tokenp_', value: token, url: config.baseUrl }]);
    return token;
  }

  async logOutViaUi() {
    await this.nav.logOut.click();
    await this.page.waitForURL(/index\.html|\/$/);
    await expect(this.nav.logIn).toBeVisible();
  }

  // ---------- Cart ----------

  /** The session token in the current context, if a user is logged in. */
  async sessionToken(): Promise<string | undefined> {
    return (await this.page.context().cookies()).find((c) => c.name === 'tokenp_' && c.value)?.value;
  }

  /**
   * Makes sure the browser has the guest identifier ("user" cookie) the store
   * keys guest carts on. Only the home page sets it; a visitor who opens a
   * product page first would otherwise share one cart with every such visitor.
   */
  async ensureGuestId() {
    const has = (await this.page.context().cookies()).some((c) => c.name === 'user' && c.value);
    if (!has) {
      await this.homePage.goto();
      await expect.poll(async () => (await this.page.context().cookies()).some((c) => c.name === 'user')).toBe(true);
    }
  }

  /** Opens the product page and selects Add to cart, waiting for the store to confirm. */
  async addToCartViaUi(name: string) {
    await this.ensureGuestId();
    const before = this.dialogs.length;
    await this.productPage.open(product(name).id);
    await this.productPage.addToCart.click();
    await expect
      .poll(() => this.dialogs.slice(before).some((d) => /^Product added/.test(d)), {
        message: `"${name}" was not added to the cart (no confirmation)`,
        timeout: 20000,
      })
      .toBe(true);
  }

  /** Adds products to a logged-in account's cart through the API. */
  async addToAccountCart(user: TestUser, names: string[]) {
    const token = await loginToken(user);
    for (const name of names) await addToAccountCart(token, product(name).id);
  }
}

setWorldConstructor(CustomWorld);
