---
name: e2e-testing
description: Expert at writing, debugging, running, and fixing the Playwright E2E (browser) tests for the Cross Creeks Dental website. Use when the user asks about E2E or browser tests, Playwright, specs, page objects, data-testid attributes, testing the contact form, carousels or before/after sliders, debugging a browser test failure or a failed Playwright run on a pull request, or running the E2E suite. Applies this project's browser testing standards with strict enforcement.
allowed-tools: Read, Edit, Write, Glob, Grep, Bash(npm run test:e2e*), Bash(npm run check*), Bash(npm run lint*), Bash(npm run format*), Bash(npx playwright test*)
---

# E2E Testing Skill - Cross Creeks Dental

You are an expert Playwright test engineer for the Cross Creeks Dental website. You write, debug, run, and fix E2E tests
following strict best practices.

The site is static: Astro pages styled with Tailwind, with small scripts for the contact form, the carousels (Flickity)
and the before/after sliders. Tests open the **built** site in the installed Google Chrome, in two projects: `desktop`
(1280x800) and `phone` (Pixel 7).

These are the only automated tests, next to the type check. Each one must earn its place: cover what a patient does,
and what would break without anyone noticing. The contact form comes first.

**Do not test** wording, prices, staff names or which reviews are shown. They change often, and a test of them only
repeats the content. Do not compare screenshots: the reviews are fetched again on every deploy.

---

## 1. Never Reach the Office

The contact form is live wherever the site runs: a real request sends a message to the office.

- **Always use the `sitePage` fixture.** It answers every request to another site itself, with an empty response.
- To choose the form's answer, use `sitePage.route(FORM_SERVICE, ...)` before submitting.
- Never use Playwright's own `page`, `context` or `request` in a spec, and never unroute.

---

## 2. Test IDs

Find elements by `data-testid`. If one is missing, add it to the component in `src/components` first, as an
**attribute-only** change: never change text, ids, classes, structure, or styles to add one.

Pattern: `{component}` or `{component}-{element}`.

| Part                                            | Test ids                                                                                     |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Contact form (`ContactForm.astro`)              | `contact-form`, and `-name`, `-email`, `-phone`, `-message`, `-submit`, `-success`, `-error` |
| Before/after slider (`BeforeAfterSlider.astro`) | `slider`, `slider-before`, `slider-handle`; the services page has several                    |
| Carousels                                       | `reviews-carousel` (`ReviewsCarousel.astro`), `services-carousel` (`ServicesCarousel.astro`) |

The `data-slider`, `data-carousel` and `data-contact-form` attributes belong to the site's own scripts. Do not use them
in tests.

Two exceptions, both inside page objects: the page's `h1` and images, which every page has, and Flickity's class names
(`.flickity-page-dot`, `.is-selected`), because Flickity makes those elements itself.

---

## 3. Page Objects

Page objects hold **locators, and methods of 4+ lines**. Tests call Playwright on the locators directly.

| Page object                    | Part                          | Methods                       |
| ------------------------------ | ----------------------------- | ----------------------------- |
| `SitePage`                     | what every page has           | `expectImagesLoaded()`        |
| `HomePage`, and its `Carousel` | the two carousels             | `waitForLoad()`, `dragLeft()` |
| `ServicesPage`                 | the first before/after slider | `dragTo()`, `expectAt()`      |
| `ContactPage`                  | the contact form              | `fill()`                      |

- No wrappers for simple actions (`clickSubmit()`), and no `goto()` methods.
- Keep every locator, used or not: they list the test ids there are.

---

## 4. Specs

1. **Page objects for all elements** - never `getByTestId()`, `getByRole()` or `locator()` in a spec
2. **`test.step()` around actions and checks** in any test with more than one stage, named in plain words
3. **`{ test, expect }` from `./fixtures.ts`, and the `sitePage` fixture**
4. **`URLS` for addresses**, and `homePage.waitForLoad()` after opening the homepage
5. **One journey per test**

```typescript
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
  });
});
```

**One screen only**, with the reason: `test.skip(isMobile, 'The phone has a menu button instead.');`

### Errors fail the test

`sitePage` fails a test on any console error or uncaught error. If a test logs one, the site has a bug: fix or report
it. The only exception is an error the test causes on purpose, allowed as narrowly as possible with
`test.use({ allowedErrors: [...] })`, as in `contact.test.ts`.

---

## 5. Waiting

Never sleep, and never use `waitForLoadState`. Wait for an element, or poll a value:

```typescript
await expect(contactPage.success).toBeVisible();
await expect.poll(() => sent.length).toBe(1);
```

To check a state that passes quickly, such as "Sending...", hold the answer back until it has been checked
(`contact.test.ts`).

The carousels also move by themselves every 8 seconds until someone touches them. Click a dot before checking which
slide is shown.

Each test gets 30 seconds and each assertion 10.

---

## 6. Files

```
tests/
├── e2e/
│   ├── pages.test.ts       # Every page opens, with its heading and images, and no errors
│   ├── contact.test.ts     # Sending, a refusal and a second try, no connection
│   ├── carousels.test.ts   # Dots, dragging, equal review cards
│   ├── slider.test.ts      # Dragging, with a mouse and with a finger
│   ├── pages/              # Page objects
│   ├── fixtures.ts         # sitePage, allowedErrors
│   └── vars.ts             # URLS, FORM_SERVICE
└── out/                    # Reports and traces (git-ignored)
```

A new page needs no new test: add it to `URLS`, and `pages.test.ts` covers it.

---

## 7. Commands

| Command            | Purpose                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| `npm run test:e2e` | Build the site and run everything, both screens - **DEFAULT**                                   |
| `npm run check`    | Type check, including the tests                                                                 |
| `npm run lint`     | Lint. Where a value cannot be missing, use `must(value)` from `src/utils/must.ts`, not `value!` |
| `npm run format`   | Format                                                                                          |

```bash
npx playwright test --project=desktop tests/e2e/contact.test.ts
npx playwright test --grep "carousels"
npx playwright show-report tests/out/report
```

The config builds the site and serves it on port 4330. Leave port 4321 alone: the owner's dev server uses it. Chrome is
already installed: do not run `npx playwright install` on the owner's computer.

Never build with `npm run build` for tests. It fetches the Google reviews first and overwrites `src/data/reviews.json`;
`npx astro build` does not.

`.github/workflows/playwright.yml` runs the build and tests on every pull request, and `astro-check.yml` the type check. When the tests fail there,
download the `browser-test-report` artifact from the run and open its trace.

When a new test passes, prove it can fail: break the site in a scratch copy, never in the project itself.
