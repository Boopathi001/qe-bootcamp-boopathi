import fs from 'node:fs';
import path from 'node:path';
import { chromium, firefox, webkit, type BrowserType, type LaunchOptions } from '@playwright/test';

/**
 * Run configuration, loaded from config/<ENV>.json.
 *
 * Select the environment with ENV=qa|stage|prod (default: qa). These
 * environment variables override single values from the file:
 *   BASE_URL  - application URL
 *   API_URL   - store API URL, used by steps to set up users and carts
 *   BROWSER  - chromium | firefox | webkit | chrome | msedge
 *   HEADED    - "true" to show the browser
 *   VIDEO     - off | on | retain-on-failure
 *   RETRIES   - how many times to retry a failed scenario (0 = no retries)
 */
export interface FrameworkConfig {
  env: string;
  baseUrl: string;
  /** Store API, used by steps to set up users and carts quickly. */
  apiUrl: string;
  browser: BrowserName;
  headless: boolean;
  /** Video recording: never, always, or kept only for failed tests. */
  video: VideoMode;
  /** How many times a failed scenario is retried before it counts as failed. */
  retries: number;
  timeouts: {
    /** Max time for one Cucumber step or hook. */
    step: number;
    /** page.goto and other navigations. */
    navigation: number;
    /** click, fill and other actions. */
    action: number;
    /** expect(...) web-first assertions. */
    expect: number;
  };
}

export const BROWSERS = ['chromium', 'firefox', 'webkit', 'chrome', 'msedge'] as const;
export type BrowserName = (typeof BROWSERS)[number];

export const VIDEO_MODES = ['off', 'on', 'retain-on-failure'] as const;
export type VideoMode = (typeof VIDEO_MODES)[number];

const CONFIG_DIR = path.resolve(__dirname, '..', 'config');
const DEFAULT_ENV = 'qa';

function loadConfig(): FrameworkConfig {
  const env = (process.env.ENV ?? DEFAULT_ENV).trim().toLowerCase();
  const file = path.join(CONFIG_DIR, `${env}.json`);

  if (!fs.existsSync(file)) {
    const available = fs
      .readdirSync(CONFIG_DIR)
      .filter((f) => f.endsWith('.json'))
      .map((f) => path.basename(f, '.json'));
    throw new Error(`Unknown ENV "${env}": config/${env}.json not found. Available: ${available.join(', ')}`);
  }

  const fromFile = JSON.parse(fs.readFileSync(file, 'utf-8')) as Omit<FrameworkConfig, 'env'>;

  const config: FrameworkConfig = {
    ...fromFile,
    env,
    baseUrl: process.env.BASE_URL ?? fromFile.baseUrl,
    apiUrl: process.env.API_URL ?? fromFile.apiUrl,
    browser: (process.env.BROWSER?.trim().toLowerCase() ?? fromFile.browser) as BrowserName,
    headless: process.env.HEADED === 'true' ? false : fromFile.headless,
    retries: process.env.RETRIES !== undefined ? Number(process.env.RETRIES) : (fromFile.retries ?? 0),
    video: (process.env.VIDEO?.trim().toLowerCase() ?? fromFile.video ?? 'retain-on-failure') as VideoMode,
  };

  if (!BROWSERS.includes(config.browser)) {
    throw new Error(`Unknown browser "${config.browser}" (from ${process.env.BROWSER ? 'BROWSER' : `config/${env}.json`}). Use one of: ${BROWSERS.join(', ')}`);
  }
  if (!VIDEO_MODES.includes(config.video)) {
    throw new Error(`Unknown video mode "${config.video}" (from ${process.env.VIDEO ? 'VIDEO' : `config/${env}.json`}). Use one of: ${VIDEO_MODES.join(', ')}`);
  }
  if (!Number.isInteger(config.retries) || config.retries < 0) {
    throw new Error(`Invalid retries "${process.env.RETRIES ?? config.retries}" (from ${process.env.RETRIES !== undefined ? 'RETRIES' : `config/${env}.json`}): use a whole number, 0 or more`);
  }
  for (const key of ['step', 'navigation', 'action', 'expect'] as const) {
    if (typeof config.timeouts?.[key] !== 'number') {
      throw new Error(`config/${env}.json: timeouts.${key} must be a number (milliseconds)`);
    }
  }
  return config;
}

export const config = loadConfig();

/**
 * Playwright browser engine and launch options for a browser name.
 * "chrome" and "msedge" run the installed Google Chrome / Microsoft Edge
 * through the chromium engine.
 */
export function browserLaunch(name: BrowserName): { type: BrowserType; options: LaunchOptions } {
  switch (name) {
    case 'firefox':
      return { type: firefox, options: {} };
    case 'webkit':
      return { type: webkit, options: {} };
    case 'chrome':
    case 'msedge':
      return { type: chromium, options: { channel: name } };
    default:
      return { type: chromium, options: {} };
  }
}
