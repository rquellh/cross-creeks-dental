import { defineConfig, devices } from '@playwright/test';
import type { ReporterDescription } from '@playwright/test';

const PORT = 4330;
const SITE = `http://127.0.0.1:${PORT}`;
const CI = Boolean(process.env.CI);

// the installed Chrome: there is no browser to download
const chrome = { channel: 'chrome' };

const reporter: Array<ReporterDescription> = [
  ['list'],
  ['html', { outputFolder: 'tests/out/report', open: 'never' }],
];
if (CI) {
  reporter.push(['github']);
}

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'tests/out/results',
  reporter,
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 2 : 0,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  use: { baseURL: SITE, trace: 'retain-on-failure' },
  // Tests the built site, on its own port so a dev server on 4321 is left alone. `astro build` is called directly
  // because `npm run build` would first replace the saved Google reviews.
  webServer: {
    command: `npx astro build && npx astro preview --host 127.0.0.1 --port ${PORT}`,
    url: SITE,
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    { name: 'desktop', use: { ...chrome, viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], ...chrome } },
  ],
});
