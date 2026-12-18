import { expect } from '@playwright/test';
import type { CDPSession, Locator, Page } from '@playwright/test';

export class ServicesPage {
  readonly page: Page;
  /** The first before/after slider, and its parts. */
  readonly slider: Locator;
  readonly before: Locator;
  readonly handle: Locator;
  #finger: CDPSession | null = null;

  constructor(page: Page) {
    this.page = page;
    this.slider = page.getByTestId('slider').first();
    this.before = this.slider.getByTestId('slider-before');
    this.handle = this.slider.getByTestId('slider-handle');
  }

  /** Drag from the middle of the slider to a share of its width, with a finger or the mouse, and let go. */
  async dragTo(share: number, { touch }: { touch: boolean }): Promise<void> {
    await this.slider.scrollIntoViewIfNeeded();
    const box = (await this.slider.boundingBox())!;
    const y = box.y + box.height / 4;
    const from = { x: box.x + box.width / 2, y };
    const to = { x: box.x + box.width * share, y };
    if (touch) {
      // Playwright itself can only tap. Keep one session for every drag: on Linux, Chrome ignores the touches of a second.
      this.#finger ??= await this.page.context().newCDPSession(this.page);
      const finger = this.#finger;
      await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
      await finger.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [to] });
      await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await this.page.mouse.move(from.x, from.y);
      await this.page.mouse.down();
      await this.page.mouse.move(to.x, to.y);
      await this.page.mouse.up();
    }
  }

  /** The line is at this share of the width, and the "before" picture ends there. */
  async expectAt(share: number): Promise<void> {
    const places = () =>
      this.slider.evaluate((slider) => {
        const before = slider.querySelector<HTMLElement>('[data-testid="slider-before"]')!;
        const handle = slider.querySelector<HTMLElement>('[data-testid="slider-handle"]')!;
        const hidden = /inset\(\S+ ([\d.]+)%/.exec(before.style.clipPath);
        return { line: Math.round(parseFloat(handle.style.left)), hidden: Math.round(Number(hidden?.[1])) };
      });
    await expect.poll(places).toEqual({ line: Math.round(share * 100), hidden: Math.round(100 - share * 100) });
  }
}
