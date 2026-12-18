import type { Route } from '@playwright/test';
import { must } from '../../src/utils/must.ts';
import { test, expect } from './fixtures.ts';
import { ContactPage, MESSAGE } from './pages/ContactPage.ts';
import { FORM_SERVICE, URLS } from './vars.ts';

const CORS = { 'access-control-allow-origin': '*' };

test('a message is sent with every field, and the patient is told', async ({ sitePage }) => {
  const contactPage = new ContactPage(sitePage);
  // Each message is held here until the test answers it.
  const sent: Array<Route> = [];
  await sitePage.route(FORM_SERVICE, (route) => {
    sent.push(route);
  });

  await test.step('An empty form is not sent', async () => {
    await sitePage.goto(URLS.CONTACT);
    await contactPage.submit.click();
    await expect(contactPage.name).toBeFocused();
    expect(sent).toEqual([]);
  });

  await test.step('While sending, the button cannot be pressed again', async () => {
    await contactPage.fill();
    await contactPage.submit.click();
    await expect(contactPage.submit).toBeDisabled();
    await expect(contactPage.submit).toHaveText('Sending...');
  });

  await test.step('The message arrived once, with every field', async () => {
    await expect.poll(() => sent.length).toBe(1);
    const body = must(must(sent[0]).request().postData());
    for (const [field, value] of Object.entries(MESSAGE)) {
      expect(body).toContain(`name="${field}"\r\n\r\n${value}\r\n`);
    }
    expect(body, 'the key that delivers it to the office').toMatch(
      /name="access_key"\s+[\w-]{36}\s/,
    );
  });

  await test.step('The patient sees that it was sent, and the form is empty', async () => {
    await must(sent[0]).fulfill({ headers: CORS, json: { success: true } });
    await expect(contactPage.success).toBeVisible();
    await expect(contactPage.error).toBeHidden();
    await expect(contactPage.message).toHaveValue('');
    await expect(contactPage.submit).toBeEnabled();
  });
});

test('a refused message shows an error, keeps the text, and can be sent again', async ({
  sitePage,
}) => {
  const contactPage = new ContactPage(sitePage);
  let success = false;
  await sitePage.route(FORM_SERVICE, (route) =>
    route.fulfill({ headers: CORS, json: { success } }),
  );

  await test.step('The service refuses it', async () => {
    await sitePage.goto(URLS.CONTACT);
    await contactPage.fill();
    await contactPage.submit.click();
    await expect(contactPage.error).toBeVisible();
    await expect(contactPage.success).toBeHidden();
    await expect(contactPage.message).toHaveValue(MESSAGE.message);
  });

  await test.step('The second try works, and the error goes away', async () => {
    success = true;
    await contactPage.submit.click();
    await expect(contactPage.success).toBeVisible();
    await expect(contactPage.error).toBeHidden();
  });
});

test.describe('without a connection', () => {
  // the browser logs the one request this test blocks
  test.use({
    allowedErrors: [
      /^console error: Failed to load resource: net::ERR_FAILED \(https:\/\/api\.web3forms\.com\/submit\)$/,
    ],
  });

  test('a message that cannot be sent shows an error', async ({ sitePage }) => {
    const contactPage = new ContactPage(sitePage);
    await sitePage.route(FORM_SERVICE, (route) => route.abort());

    await sitePage.goto(URLS.CONTACT);
    await contactPage.fill();
    await contactPage.submit.click();

    await expect(contactPage.error).toBeVisible();
    await expect(contactPage.submit).toBeEnabled();
  });
});
