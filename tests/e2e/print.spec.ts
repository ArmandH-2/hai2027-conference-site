// Print (docs/ux/print.md): the call for papers prints as a complete A4 document. Whether a theme splits across
// pages is checked by eye on the PDF; this checks what can be measured.
import { expect, test } from '@playwright/test';
import { pagePath } from '../../src/lib/routes.ts';
import { ROOT } from './routes.ts';

const call = (locale: 'ar' | 'en') => `${ROOT.replace(/\/$/, '')}${pagePath(locale, 'call-for-papers')}`;

for (const locale of ['ar', 'en'] as const) {
  test.describe(`printed call (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      // A phone width first: on screen the themes fold there, so printing has to open them.
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(call(locale));
      await page.emulateMedia({ media: 'print' });
    });

    test('hides the screen furniture and keeps the call', async ({ page }) => {
      for (const selector of ['.main-nav', '.language-links', '.submit-bar', '.call__aside', '.call__end', '.site-footer__map']) {
        await expect(page.locator(selector).first(), selector).toBeHidden();
      }
      await expect(page.locator('.brand__name')).toBeVisible();
      // Every theme's sub-topics print, folded or not on screen.
      for (const list of await page.locator('.theme-list details > :not(summary)').all()) await expect(list).toBeVisible();
    });

    test('ends with the submission and website addresses, printed once', async ({ page }) => {
      const closing = page.locator('.call__print');
      await expect(closing).toBeVisible();
      const submit = closing.locator('a[href^="https://"]');
      await expect(submit).toHaveText((await submit.getAttribute('href'))!);
      await expect(closing).toContainText('iul.edu.lb/conferences/hai2027');
      const after = (el: Element) => getComputedStyle(el, '::after').content;
      expect(await submit.evaluate(after)).toBe('none');
      // Elsewhere, an outside link prints its address after the text.
      const outside = page.locator('main a[href^="http"]:not(.call__print a)').first();
      if (await outside.count()) expect(await outside.evaluate(after)).toContain('http');
    });
  });
}

test('the Arabic call fits on four or five A4 pages', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'page.pdf is Chromium only');
  await page.goto(call('ar'));
  await page.evaluate(() => document.fonts.ready);
  const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true });
  const pages = pdf.toString('latin1').match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
  expect(pages).toBeGreaterThanOrEqual(4);
  expect(pages).toBeLessThanOrEqual(5);
});
