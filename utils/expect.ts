import { expect as baseExpect } from '@playwright/test';
import { config } from './config';

/**
 * Playwright's expect, set to the environment's assertion timeout.
 * Use it in Cucumber steps instead of importing expect from @playwright/test,
 * whose default assertion timeout is 5 seconds.
 */
export const expect = baseExpect.configure({ timeout: config.timeouts.expect });
