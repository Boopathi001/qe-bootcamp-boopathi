import fs from 'node:fs';
import path from 'node:path';
import { After, AfterAll, Before, BeforeAll, Status, setDefaultTimeout } from '@cucumber/cucumber';
import type { Browser } from '@playwright/test';
import { browserLaunch, config } from '../utils/config';
import type { CustomWorld } from './world';

setDefaultTimeout(config.timeouts.step);

const VIDEO_DIR = 'reports/videos';

let browser: Browser;
/** Attempt number per scenario, so retried attempts get separate video files. */
const attempts = new Map<string, number>();

BeforeAll(async () => {
  console.log(
    `\nEnvironment: ${config.env} | URL: ${config.baseUrl} | Browser: ${config.browser}` +
      `${config.headless ? '' : ' (headed)'} | Video: ${config.video} | Retries: ${config.retries}\n`,
  );
  const { type, options } = browserLaunch(config.browser);
  browser = await type.launch({ ...options, headless: config.headless });
});

Before(async function (this: CustomWorld, { pickle }) {
  attempts.set(pickle.id, (attempts.get(pickle.id) ?? 0) + 1);
  await this.init(browser, pickle.uri, pickle.name, pickle.tags.map((t) => t.name));
});

After(async function (this: CustomWorld, { pickle, result }) {
  const failed = result?.status === Status.FAILED;

  if (failed && this.page) {
    const screenshot = await this.page.screenshot({ fullPage: true });
    this.attach(screenshot, 'image/png');
  }

  for (const extra of this.extraContexts) await extra.close().catch(() => undefined);

  const video = this.page?.video();
  // The video file is complete only once the context is closed.
  await this.context?.close();

  if (video) {
    const keep = config.video === 'on' || (config.video === 'retain-on-failure' && failed);
    if (keep) {
      const file = path.join(VIDEO_DIR, `${fileSafe(path.basename(this.featureUri, '.feature'))}--${fileSafe(this.scenarioName)}--attempt${attempts.get(pickle.id)}--${timestamp()}.webm`);
      await video.saveAs(file);
      this.attach(fs.readFileSync(file), 'video/webm');
      this.attach(`Video: ${path.resolve(file)}`, 'text/plain');
    }
    await video.delete();
  }
});

AfterAll(async () => {
  await browser?.close();
  fs.rmSync(path.join(VIDEO_DIR, '.tmp'), { recursive: true, force: true });
});

function fileSafe(text: string): string {
  return text.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 80);
}

function timestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, '-');
}
