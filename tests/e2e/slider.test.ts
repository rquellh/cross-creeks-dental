import { test } from './fixtures.ts';
import { ServicesPage } from './pages/ServicesPage.ts';
import { URLS } from './vars.ts';

test('dragging a before/after slider moves the line and uncovers the picture', async ({
  sitePage,
  hasTouch,
}) => {
  const servicesPage = new ServicesPage(sitePage);

  await test.step('The slider starts in the middle', async () => {
    await sitePage.goto(URLS.SERVICES);
    await servicesPage.expectAt(0.5);
  });

  await test.step('Drag it to the left, then to the right', async () => {
    await servicesPage.dragTo(0.25, { touch: hasTouch });
    await servicesPage.expectAt(0.25);
    await servicesPage.dragTo(0.8, { touch: hasTouch });
    await servicesPage.expectAt(0.8);
  });

  await test.step('After letting go, the mouse no longer moves it', async () => {
    await servicesPage.slider.hover();
    await servicesPage.expectAt(0.8);
  });
});
