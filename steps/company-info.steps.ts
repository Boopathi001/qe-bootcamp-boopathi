import { DataTable, Then, When } from '@cucumber/cucumber';
import { productsIn, type Category } from '../utils/catalogue';
import { expect } from '../utils/expect';
import { tabTo } from '../utils/keyboard';
import type { CustomWorld } from './world';

const THANKS = 'Thanks for the message!!';

// ---------- Contact ----------

When('I select Contact in the top menu', async function (this: CustomWorld) {
  await this.nav.contact.click();
  await expect(this.info.contactModal).toBeVisible();
  await this.info.contactEmail.waitFor({ state: 'visible' });
});

Then('the contact form titled {string} opens', async function (this: CustomWorld, title: string) {
  await expect(this.info.contactModal).toBeVisible();
  await expect(this.info.contactTitle).toHaveText(title);
});

Then(
  'the contact form shows the fields {string} and a {string} button',
  async function (this: CustomWorld, fields: string, button: string) {
    const inputs = { 'Contact Email': this.info.contactEmail, 'Contact Name': this.info.contactName, Message: this.info.contactMessage };
    for (const field of fields.split(',').map((f) => f.trim())) {
      await expect(this.info.contactModal.getByText(`${field}:`, { exact: true }), `label "${field}"`).toBeVisible();
      const input = inputs[field as keyof typeof inputs];
      if (!input) throw new Error(`Unknown contact field "${field}"`);
      await expect(input, `field "${field}"`).toBeVisible();
    }
    await expect(this.info.contactModal.getByRole('button', { name: button })).toBeVisible();
  },
);

When('I send a contact message with:', async function (this: CustomWorld, table: DataTable) {
  const values = table.rowsHash();
  const value = (key: string) => (values[key] === '(empty)' ? '' : (values[key] ?? ''));
  await this.info.contactEmail.fill(value('Email'));
  await this.info.contactName.fill(value('Name'));
  await this.info.contactMessage.fill(value('Message'));
  this.vars.contactStart = this.dialogs.length;
  await this.info.contactSend.click();
  await this.page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined);
});

Then('the contact message is not sent', async function (this: CustomWorld) {
  await this.page.waitForTimeout(2000);
  const shown = this.dialogs.slice(this.vars.contactStart as number);
  expect(shown, `The message was sent. Pop-ups seen: ${JSON.stringify(shown)}`).not.toContain(THANKS);
});

Then('the contact form names {string} as the field to fix', async function (this: CustomWorld, field: string) {
  const name = new RegExp(field, 'i');
  const shown = this.dialogs.slice(this.vars.contactStart as number);
  if (shown.some((d) => name.test(d) && d !== THANKS)) return;
  // Otherwise an error must be shown in the form (not just the field's label).
  const errors = this.info.contactModal.locator('.invalid-feedback, .error, [role="alert"], .text-danger');
  const texts = await errors.allInnerTexts().catch(() => [] as string[]);
  expect(
    texts.some((t) => name.test(t)),
    `No message names "${field}" as the field to fix. Pop-ups seen: ${JSON.stringify(shown)}; errors in form: ${JSON.stringify(texts)}`,
  ).toBe(true);
});

Then(
  'the message has arrived in the customer service inbox with the email, name and message text',
  function () {
    // Needs access to the store's customer service inbox: checked by a person.
    return 'pending';
  },
);

// ---------- About us video ----------

When('I select About us in the top menu', async function (this: CustomWorld) {
  await this.nav.aboutUs.click();
  await expect(this.info.aboutModal).toBeVisible();
});

Then('the About us window opens with the company video', async function (this: CustomWorld) {
  await expect(this.info.aboutModal).toBeVisible();
  await expect(this.info.video).toBeVisible();
});

async function waitForPlaying(world: CustomWorld) {
  const start = (await world.info.player()).currentTime;
  await expect
    .poll(async () => {
      const p = await world.info.player();
      return !p.paused && p.currentTime > start + 0.3;
    }, { message: 'The video did not start playing', timeout: 20000 })
    .toBe(true);
}

When('I play the video', async function (this: CustomWorld) {
  if (await this.info.bigPlay.isVisible()) await this.info.bigPlay.click();
  else await this.info.playControl.click();
});

Then('the video is playing', async function (this: CustomWorld) {
  await waitForPlaying(this);
});

Then('the video is paused', async function (this: CustomWorld) {
  await expect.poll(async () => (await this.info.player()).paused, { message: 'The video is still playing' }).toBe(true);
});

When("I select the video's play\\/pause control", async function (this: CustomWorld) {
  // The big play button covers the player until the first play.
  if (await this.info.bigPlay.isVisible()) await this.info.bigPlay.click();
  else await this.info.playControl.click();
});

When('I set the video volume to {int}%', async function (this: CustomWorld, percent: number) {
  this.vars.volumeBefore = (await this.info.player()).volume;
  await this.info.muteControl.hover();
  const box = await this.info.volumeBar.boundingBox();
  if (!box) throw new Error('The volume control is not shown');
  await this.page.mouse.click(box.x + (box.width * percent) / 100, box.y + box.height / 2);
});

Then('the video volume has changed', async function (this: CustomWorld) {
  await expect
    .poll(async () => (await this.info.player()).volume, { message: 'The volume did not change' })
    .not.toBe(this.vars.volumeBefore);
});

When("I select the point {int}% along the video's progress bar", async function (this: CustomWorld, percent: number) {
  this.vars.seekPercent = percent;
  await this.info.progressBar.click({ position: await positionAt(this, percent) });
});

async function positionAt(world: CustomWorld, percent: number) {
  const box = await world.info.progressBar.boundingBox();
  if (!box) throw new Error('The progress bar is not shown');
  return { x: (box.width * percent) / 100, y: box.height / 2 };
}

Then('the video has jumped to about {int}% of its length', async function (this: CustomWorld, percent: number) {
  await expect
    .poll(async () => {
      const { currentTime, duration } = await this.page.evaluate(() => {
        const p = (window as unknown as { videojs: (id: string) => any }).videojs('example-video');
        return { currentTime: p.currentTime() as number, duration: p.duration() as number };
      });
      return duration > 0 ? Math.round((currentTime / duration) * 100) : -1;
    }, { message: 'The video did not jump to the chosen point' })
    .toBeGreaterThanOrEqual(percent - 10);
});

When("I select the video's picture-in-picture control", async function (this: CustomWorld) {
  await this.info.pipControl.click();
});

Then('the video plays in a floating window', async function (this: CustomWorld) {
  await expect.poll(async () => (await this.info.player()).pip, { message: 'The video did not open in picture-in-picture' }).toBe(true);
  await this.page.evaluate(() => document.exitPictureInPicture?.().catch(() => undefined));
});

When("I select the video's fullscreen control", async function (this: CustomWorld) {
  await this.info.fullscreenControl.click();
});

Then('the video fills the screen', async function (this: CustomWorld) {
  await expect.poll(async () => (await this.info.player()).fullscreen, { message: 'The video did not go fullscreen' }).toBe(true);
});

Then('the video is back in the window', async function (this: CustomWorld) {
  await expect.poll(async () => (await this.info.player()).fullscreen, { message: 'The video is still fullscreen' }).toBe(false);
  await expect(this.info.aboutModal).toBeVisible();
});

When('I close the About us window', async function (this: CustomWorld) {
  await this.info.aboutClose.click();
});

Then('the About us window is closed and the video is stopped', async function (this: CustomWorld) {
  await expect(this.info.aboutModal).toBeHidden();
  await expect.poll(async () => (await this.info.player()).paused, { message: 'The video kept playing after the window closed' }).toBe(true);
});

Then('every video control can be operated from the keyboard', async function (this: CustomWorld) {
  const failures: string[] = [];
  const player = () => this.info.player();
  const check = async (name: string, ok: () => Promise<boolean>) => {
    const passed = await expect.poll(ok, { timeout: 8000 }).toBe(true).then(() => true, () => false);
    if (!passed) failures.push(name);
  };
  const reach = async (name: string, target: typeof this.info.playControl) => {
    const reached = await tabTo(this.page, target, 40);
    if (!reached) failures.push(`${name} cannot be reached with Tab`);
    return reached;
  };

  // video.js shows only its big play button until the video has started.
  if (await this.info.bigPlay.isVisible()) {
    if (await reach('The big play button', this.info.bigPlay)) {
      await this.page.keyboard.press('Enter');
      await check('Play from the keyboard', async () => !(await player()).paused);
    }
  }
  if (await reach('Play/pause', this.info.playControl)) {
    const wasPaused = (await player()).paused;
    await this.page.keyboard.press('Space');
    await check('Play/pause from the keyboard', async () => (await player()).paused !== wasPaused);
  }
  if (await reach('Volume', this.info.volumeBar)) {
    const before = (await player()).volume;
    for (let i = 0; i < 3; i++) await this.page.keyboard.press('ArrowDown');
    await check('Volume from the keyboard', async () => (await player()).volume !== before);
  }
  if (await reach('Progress', this.info.progressBar)) {
    const before = (await player()).currentTime;
    for (let i = 0; i < 3; i++) await this.page.keyboard.press('ArrowRight');
    await check('Progress from the keyboard', async () => (await player()).currentTime > before);
  }
  if (await reach('Picture-in-picture', this.info.pipControl)) {
    await this.page.keyboard.press('Enter');
    await check('Picture-in-picture from the keyboard', async () => (await player()).pip);
    await this.page.evaluate(() => document.exitPictureInPicture?.().catch(() => undefined));
  }
  if (await reach('Fullscreen', this.info.fullscreenControl)) {
    await this.page.keyboard.press('Enter');
    await check('Fullscreen from the keyboard', async () => (await player()).fullscreen);
    await this.page.keyboard.press('Enter');
    await check('Exit fullscreen from the keyboard', async () => !(await player()).fullscreen);
  }
  // Leave the video stopped before the window is closed.
  await this.page.evaluate(() => (window as unknown as { videojs: (id: string) => any }).videojs('example-video').pause());
  expect(failures, `Video controls that do not work from the keyboard: ${failures.join('; ')}`).toEqual([]);
});

// ---------- Footer ----------

When('I open the {word} category', async function (this: CustomWorld, category: Category) {
  await this.homePage.open();
  await this.homePage.selectCategory(category, productsIn(category));
});

Then('the footer shows an {string} statement', async function (this: CustomWorld, heading: string) {
  const section = this.info.footer.locator('.caption', { has: this.page.getByText(heading, { exact: true }) });
  await expect(section).toBeVisible();
  const statement = (await section.locator('p').allInnerTexts()).join(' ').trim();
  expect(statement.length, `The "${heading}" section has no statement`).toBeGreaterThan(20);
});

Then(
  "the footer's {string} section shows {string}",
  async function (this: CustomWorld, heading: string, lines: string) {
    const section = this.info.footer.locator('.caption', { has: this.page.getByText(heading, { exact: true }) });
    await expect(section).toBeVisible();
    const shown = (await section.locator('p').allInnerTexts()).map((t) => t.trim());
    for (const line of lines.split(/,\s*(?=[A-Z][a-z]+:)/)) {
      expect(shown, `"${heading}" should show "${line}"`).toContain(line.trim());
    }
  },
);

Then('the last line of the page reads {string}', async function (this: CustomWorld, text: string) {
  await this.info.copyright.scrollIntoViewIfNeeded();
  await expect(this.info.copyright).toBeVisible();
  await expect(this.info.copyright).toHaveText(text);
  // Nothing visible comes after it.
  const last = await this.page.evaluate(() => {
    const all = Array.from(document.body.querySelectorAll('*')).filter((el) => {
      const r = (el as HTMLElement).getBoundingClientRect();
      return r.height > 0 && (el as HTMLElement).innerText?.trim() && el.children.length === 0;
    });
    const bottom = all.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0] as HTMLElement | undefined;
    return bottom?.innerText.trim();
  });
  expect(last, 'The copyright text is not the last line of the page').toBe(text);
});
