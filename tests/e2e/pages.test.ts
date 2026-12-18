import { test, expect } from './fixtures.ts';
import { SitePage } from './pages/SitePage.ts';
import { URLS } from './vars.ts';

for (const [name, url] of Object.entries(URLS)) {
  test(`${name} loads with its heading and images, and no errors`, async ({ sitePage }) => {
    const anyPage = new SitePage(sitePage);

    await test.step('The page opens', async () => {
      const response = await sitePage.goto(url);
      expect(response?.status()).toBe(200);
      await expect(anyPage.heading).toBeVisible();
    });

    await test.step('Every image loads', () => anyPage.expectImagesLoaded());
  });
}
