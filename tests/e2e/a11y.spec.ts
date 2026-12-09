import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { CONTENT_ROUTES, ROOT } from './routes.ts';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test('the root page redirects to the Arabic home', async ({ page, request }) => {
  // Read the raw HTML: the browser leaves the page too fast to inspect it.
  const html = await (await request.get(ROOT)).text();
  expect(html).toMatch(/<meta http-equiv="refresh" content="0; url=ar\/">/);
  // Canonical to the Arabic home, without noindex: search engines may carry a noindex over to the canonical target.
  expect(html).toMatch(/<link rel="canonical" href="[^"]*\/ar\/">/);
  expect(html).not.toContain('noindex');
  await page.goto(ROOT);
  await page.waitForURL(`**${ROOT}ar/`);
  expect(new URL(page.url()).pathname).toBe(`${ROOT}ar/`);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`axe, ${colorScheme} scheme`, () => {
    test.use({ colorScheme });

    // Every Arabic and English page, and the French call with its own frame.
    for (const route of [...CONTENT_ROUTES, `${ROOT}fr/`]) {
      test(route, async ({ page }) => {
        await page.goto(route);
        const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(violations).toEqual([]);
      });
    }
  });
}
