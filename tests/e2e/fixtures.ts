import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { must } from '../../src/utils/must.ts';

interface SiteFixtures {
  /** Errors a test causes on purpose. Keep the patterns as narrow as possible. */
  allowedErrors: Array<RegExp>;
  /** A page cut off from other sites, that fails the test if it logs an error. */
  sitePage: Page;
}

export const test = base.extend<SiteFixtures>({
  allowedErrors: [[], { option: true }],

  sitePage: async ({ page, context, baseURL, allowedErrors }, provide) => {
    // Nothing leaves this machine: a test must never send a message to the office. Other sites get an empty answer.
    const ownOrigin = new URL(must(baseURL)).origin;
    await context.route(
      (url) => url.protocol.startsWith('http') && url.origin !== ownOrigin,
      (route) =>
        route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: '' }),
    );

    const problems: Array<string> = [];
    page.on('console', (message) => {
      if (message.type() === 'error') {
        problems.push(`console error: ${message.text()} (${message.location().url})`);
      }
    });
    page.on('pageerror', (error) => {
      problems.push(`uncaught error: ${error.message}`);
    });

    await provide(page);

    const unexpected = problems.filter(
      (problem) => !allowedErrors.some((allowed) => allowed.test(problem)),
    );
    expect(unexpected, 'The page logged errors').toEqual([]);
  },
});

export { expect };
