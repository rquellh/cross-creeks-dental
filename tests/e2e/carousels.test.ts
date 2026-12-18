import { test, expect } from './fixtures.ts';
import { HomePage } from './pages/HomePage.ts';
import { URLS } from './vars.ts';

test('the carousels move by their dots and by dragging', async ({ sitePage, isMobile }) => {
  const homePage = new HomePage(sitePage);

  await test.step('Both carousels start', async () => {
    await sitePage.goto(URLS.HOME);
    await homePage.waitForLoad();
  });

  for (const [name, carousel] of Object.entries({
    reviews: homePage.reviews,
    services: homePage.services,
  })) {
    await test.step(`The last dot shows the last of the ${name}`, async () => {
      await carousel.dots.last().click();
      await expect(carousel.cells.last()).toHaveClass(/is-selected/);
    });

    // Flickity reads fingers and the mouse through the same pointer events, so one of them is enough.
    if (!isMobile) {
      await test.step(`Dragging the ${name} goes on to the first`, async () => {
        await carousel.dragLeft();
        await expect(carousel.cells.first()).toHaveClass(/is-selected/);
      });
    }
  }
});

test('review cards are all as tall as the longest review', async ({ sitePage }) => {
  const homePage = new HomePage(sitePage);

  await sitePage.goto(URLS.HOME);
  await homePage.waitForLoad();

  const heights = () =>
    homePage.reviews.cells.evaluateAll(
      (cells: Array<HTMLElement>) => new Set(cells.map((cell) => cell.offsetHeight)).size,
    );
  await expect.poll(heights, 'different card heights').toBe(1);
});
