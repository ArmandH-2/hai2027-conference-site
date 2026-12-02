// Share previews and site icons (docs/ux/seo-and-social.md): every tag points at a file the build serves.
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { CONTENT_ROUTES, ROOT } from './routes.ts';

/** Our own absolute URLs name the production host; the preview serves the same paths. */
const served = (href: string) => new URL(href).pathname;

test.describe('share previews', () => {
  for (const route of CONTENT_ROUTES) {
    test(`${route} names its own URL and a served card`, async ({ page, request }) => {
      await page.goto(route);
      const meta = (property: string) => page.locator(`meta[property="${property}"]`).getAttribute('content');
      expect(served((await meta('og:url'))!)).toBe(route);
      expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(await meta('og:url'));

      const card = await request.get(served((await meta('og:image'))!));
      expect(card.status()).toBe(200);
      expect(card.headers()['content-type']).toContain('image/png');
      const { width, height } = await sharp(await card.body()).metadata();
      expect([width, height]).toEqual([Number(await meta('og:image:width')), Number(await meta('og:image:height'))]);
    });
  }
});

test('the cards stay under the 300 KB that WhatsApp shows', async ({ request }) => {
  for (const locale of ['ar', 'en']) {
    const card = await request.get(`${ROOT}og/hai2027-${locale}.png`);
    expect(card.status()).toBe(200);
    expect((await card.body()).length).toBeLessThan(300 * 1024);
  }
});

test('the icons and the manifest are served', async ({ page, request }) => {
  await page.goto(CONTENT_ROUTES[0]!);
  for (const rel of ['icon', 'apple-touch-icon', 'manifest']) {
    for (const href of await page.locator(`link[rel="${rel}"]`).evaluateAll((els) => els.map((el) => el.getAttribute('href')))) {
      expect((await request.get(href!)).status(), href!).toBe(200);
    }
  }
  // Manifest icons resolve against the manifest's own URL, not the page's.
  const manifestUrl = new URL((await page.locator('link[rel="manifest"]').getAttribute('href'))!, page.url());
  const manifest = await (await request.get(manifestUrl.pathname)).json();
  for (const icon of manifest.icons) {
    expect((await request.get(new URL(icon.src, manifestUrl).pathname)).status(), icon.src).toBe(200);
  }
});
