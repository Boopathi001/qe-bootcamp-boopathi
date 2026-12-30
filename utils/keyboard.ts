import type { Locator, Page } from '@playwright/test';
import type { CustomWorld } from '../steps/world';

/** True when `target` currently has keyboard focus. */
export async function isFocused(target: Locator): Promise<boolean> {
  return target
    .first()
    .evaluate((el) => el === document.activeElement || el.contains(document.activeElement))
    .catch(() => false);
}

/**
 * Moves keyboard focus to `target` using only Tab (forwards), then Shift+Tab
 * (backwards) if it was not reached. Returns false if the keyboard cannot reach it.
 */
export async function tabTo(page: Page, target: Locator, maxPresses = 80): Promise<boolean> {
  if (await isFocused(target)) return true;
  for (const key of ['Tab', 'Shift+Tab']) {
    for (let i = 0; i < maxPresses; i++) {
      await page.keyboard.press(key);
      if (await isFocused(target)) return true;
    }
  }
  return false;
}

/** True when the focused element draws a focus outline, ring or shadow. */
export async function hasVisibleFocus(page: Page): Promise<boolean> {
  // Bootstrap animates the focus ring (0.15 s); read the style once it has finished.
  await page.waitForTimeout(300);
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return false;
    const style = getComputedStyle(el);
    const outline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0;
    const shadow = style.boxShadow !== 'none';
    return outline || shadow;
  });
}

/** Locator for a focus target named in a step, e.g. "the carousel next arrow". */
export function focusTarget(world: CustomWorld, name: string): Locator {
  const indicator = /^carousel indicator (\d+)$/.exec(name);
  if (indicator) return world.homePage.carouselIndicators.nth(Number(indicator[1]) - 1);
  const targets: Record<string, Locator> = {
    'the carousel next arrow': world.homePage.carouselNext,
    'the carousel previous arrow': world.homePage.carouselPrev,
    'the About us menu item': world.nav.aboutUs,
    'the About us Close button': world.info.aboutClose,
  };
  const found = targets[name];
  if (!found) throw new Error(`Unknown focus target "${name}". Known: ${Object.keys(targets).join(', ')}, carousel indicator <n>`);
  return found;
}
