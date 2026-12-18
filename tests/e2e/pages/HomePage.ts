import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { must } from '../../../src/utils/must.ts';

/** A carousel. Flickity adds the dots and the class names when it starts. */
export class Carousel {
  readonly root: Locator;
  readonly cells: Locator;
  readonly dots: Locator;
  readonly selectedCell: Locator;

  constructor(root: Locator) {
    this.root = root;
    this.cells = root.locator('.carousel-cell');
    this.dots = root.locator('.flickity-page-dot');
    this.selectedCell = root.locator('.carousel-cell.is-selected');
  }

  /** Drag one slide to the left with the mouse. */
  async dragLeft(): Promise<void> {
    await this.root.scrollIntoViewIfNeeded();
    const box = must(await this.root.boundingBox());
    const y = box.y + box.height / 3;
    const middle = box.x + box.width / 2;
    await this.root.page().mouse.move(middle, y);
    await this.root.page().mouse.down();
    await this.root.page().mouse.move(middle - 150, y, { steps: 5 });
    await this.root.page().mouse.up();
  }
}

export class HomePage {
  readonly page: Page;
  readonly reviews: Carousel;
  readonly services: Carousel;

  constructor(page: Page) {
    this.page = page;
    this.reviews = new Carousel(page.getByTestId('reviews-carousel'));
    this.services = new Carousel(page.getByTestId('services-carousel'));
  }

  /** Both carousels have started. */
  async waitForLoad(): Promise<void> {
    for (const carousel of [this.reviews, this.services]) {
      await expect(carousel.root).toHaveClass(/flickity-enabled/);
      await expect(carousel.dots).toHaveCount(await carousel.cells.count());
    }
  }
}
