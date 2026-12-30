import { type Locator, type Page } from '@playwright/test';
import locators from '../locators/InfoModals.json';

/** Contact form, About us video window and the footer. */
export class InfoModals {
  readonly page: Page;
  readonly contactModal: Locator;
  readonly contactTitle: Locator;
  readonly contactEmail: Locator;
  readonly contactName: Locator;
  readonly contactMessage: Locator;
  readonly contactSend: Locator;
  readonly aboutModal: Locator;
  readonly aboutClose: Locator;
  readonly video: Locator;
  readonly bigPlay: Locator;
  readonly playControl: Locator;
  readonly muteControl: Locator;
  readonly volumeBar: Locator;
  readonly progressBar: Locator;
  readonly pipControl: Locator;
  readonly fullscreenControl: Locator;
  readonly footer: Locator;
  readonly copyright: Locator;

  constructor(page: Page) {
    this.page = page;
    this.contactModal = page.locator(locators.contactModal);
    this.contactTitle = page.locator(locators.contactTitle);
    this.contactEmail = page.locator(locators.contactEmail);
    this.contactName = page.locator(locators.contactName);
    this.contactMessage = page.locator(locators.contactMessage);
    this.contactSend = page.locator(locators.contactSend);
    this.aboutModal = page.locator(locators.aboutModal);
    this.aboutClose = page.locator(locators.aboutClose);
    this.video = page.locator(locators.video);
    this.bigPlay = page.locator(locators.bigPlay);
    this.playControl = page.locator(locators.playControl);
    this.muteControl = page.locator(locators.muteControl);
    this.volumeBar = page.locator(locators.volumeBar);
    this.progressBar = page.locator(locators.progressBar);
    this.pipControl = page.locator(locators.pipControl);
    this.fullscreenControl = page.locator(locators.fullscreenControl);
    this.footer = page.locator(locators.footer);
    this.copyright = page.locator(locators.copyright);
  }

  /** State of the About us video player (video.js), read in the page. */
  async player(): Promise<{ paused: boolean; muted: boolean; volume: number; currentTime: number; fullscreen: boolean; pip: boolean }> {
    return this.page.evaluate(() => {
      const p = (window as unknown as { videojs: (id: string) => any }).videojs('example-video');
      return {
        paused: p.paused(),
        muted: p.muted(),
        volume: p.volume(),
        currentTime: p.currentTime(),
        fullscreen: p.isFullscreen(),
        pip: !!document.pictureInPictureElement,
      };
    });
  }
}
