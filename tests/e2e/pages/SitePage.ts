import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

/** What every page has. */
export class SitePage {
  readonly page: Page;
  readonly heading: Locator;
  readonly images: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.images = page.locator('img');
  }

  /** Every image has a picture, including those that only load when scrolled to. */
  async expectImagesLoaded(): Promise<void> {
    await this.images.evaluateAll((images) => {
      for (const image of images as Array<HTMLImageElement>) {
        image.loading = 'eager';
      }
    });
    const broken = () =>
      this.images.evaluateAll((images) =>
        (images as Array<HTMLImageElement>)
          .filter((image) => !image.complete || image.naturalWidth === 0)
          .map((image) => image.currentSrc || image.src),
      );
    await expect.poll(broken, 'images that did not load').toEqual([]);
  }
}
