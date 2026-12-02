// The single-file fallback (ADR 0006, PRD D10), opened where WordPress serves it. Every request the page makes is
// answered by this test: the two files themselves, and nothing else. Run `pnpm build:single` first.
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { singleFileName, singleFileUrl } from '../../src/config/single-file.ts';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const LOCALES = ['ar', 'en'] as const;
const DEC_1_BEIRUT = new Date('2026-12-01T12:00:00+02:00');
const fileOf = (locale: 'ar' | 'en') =>
  readFileSync(new URL(`../../dist-single/${singleFileName(locale)}`, import.meta.url));

/** The faces each file must draw with, loaded from the file itself. */
const FONTS = {
  ar: ['IBM Plex Sans Arabic', 'Noto Naskh Arabic', 'IBM Plex Sans'],
  en: ['IBM Plex Sans', 'IBM Plex Serif', 'Noto Naskh Arabic'],
};

/** Serves the two files at their WordPress address and records every other request, which is then refused. */
async function serve(page: Page): Promise<string[]> {
  const files = new Map(LOCALES.map((locale) => [singleFileUrl(locale), fileOf(locale)]));
  const elsewhere: string[] = [];
  await page.route('**/*', async (route) => {
    const body = files.get(route.request().url().split('#')[0] ?? '');
    if (body) return route.fulfill({ body, contentType: 'text/html; charset=utf-8' });
    elsewhere.push(route.request().url());
    return route.abort();
  });
  // A hash mismatch would leave the page silently unstyled or inert, so every CSP report is collected.
  await page.addInitScript(() => {
    const reports: string[] = [];
    Object.assign(window, { cspReports: reports });
    document.addEventListener('securitypolicyviolation', (event) =>
      reports.push(`${event.violatedDirective} ${event.blockedURI}`),
    );
  });
  return elsewhere;
}

for (const locale of LOCALES) {
  test.describe(singleFileName(locale), () => {
    test('loads nothing but itself, under its own policy, in its own fonts', async ({ page }) => {
      const elsewhere = await serve(page);
      await page.goto(singleFileUrl(locale));
      await page.evaluate(() => document.fonts.ready);
      // Draw every part, so any font, image or script it would fetch is asked for.
      await page.locator('footer').scrollIntoViewIfNeeded();

      expect(elsewhere).toEqual([]);
      expect(await page.evaluate(() => (window as unknown as { cspReports: string[] }).cspReports)).toEqual([]);
      const faces = await page.evaluate(() =>
        [...document.fonts].map((face) => ({ family: face.family.replaceAll('"', ''), status: face.status })),
      );
      // The metric-matched fallback faces point at local() system fonts, which a machine may lack; only the web
      // fonts come from the file.
      const webFonts = faces.filter((face) => !face.family.endsWith(' fallback'));
      expect(webFonts.filter((face) => face.status === 'error')).toEqual([]);
      const loaded = new Set(webFonts.filter((face) => face.status === 'loaded').map((face) => face.family));
      for (const family of FONTS[locale]) expect(loaded, family).toContain(family);
    });

    test('counts the days to the abstract deadline', async ({ page }) => {
      await serve(page);
      await page.clock.setFixedTime(DEC_1_BEIRUT);
      await page.goto(singleFileUrl(locale));
      await expect(page.locator('[data-days-until]')).toHaveText(
        locale === 'ar' ? '(42 يومًا متبقيًا)' : '(42 days left)',
      );
    });

    test('joins its parts with in-file links and leads to the other language', async ({ page }) => {
      await serve(page);
      await page.goto(singleFileUrl(locale));
      for (const id of ['call-for-papers', 'submit', 'dates']) {
        await page.locator(`.single-nav a[href="#${id}"]`).click();
        await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
      }
      const other = locale === 'ar' ? 'en' : 'ar';
      await page.locator(`.language-links a[hreflang="${other}"]`).click();
      await expect(page).toHaveURL(singleFileUrl(other));
      await expect(page.locator('html')).toHaveAttribute('lang', other);
    });

    for (const colorScheme of ['light', 'dark'] as const) {
      test(`has no axe violations, ${colorScheme} scheme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await serve(page);
        await page.goto(singleFileUrl(locale));
        const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(violations).toEqual([]);
      });
    }
  });
}
