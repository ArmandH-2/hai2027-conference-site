import { expect, test, type Page } from '@playwright/test';

const BASE = '/conferences/hai2027';
const LOCALES = ['ar', 'en'] as const;

/** The bar's height and the space the page reserves for it (scroll-padding-bottom), in CSS pixels. */
async function barAndReserve(page: Page) {
  return page.evaluate(() => {
    const bar = document.querySelector<HTMLElement>('[data-submit-bar]')!;
    return {
      bar: bar.getBoundingClientRect().height,
      reserve: Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom),
      overflows: bar.scrollHeight > bar.clientHeight,
    };
  });
}

for (const width of [320, 360]) {
  for (const locale of LOCALES) {
    test(`the sticky bar fits the space reserved for it (${locale}, ${width} px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      await page.goto(`${BASE}/${locale}/dates/`);
      await expect(page.locator('[data-submit-bar]')).toBeVisible();
      const { bar, reserve, overflows } = await barAndReserve(page);
      expect(bar).toBeLessThanOrEqual(reserve);
      // Content that spilled out of a fixed-height bar would also hide things.
      expect(overflows).toBe(false);
    });
  }
}

for (const locale of LOCALES) {
  test(`no focused element ends up under the sticky bar (${locale}, 360 px)`, async ({ page, browserName }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`${BASE}/${locale}/dates/`);
    const bar = page.locator('[data-submit-bar]');
    await expect(bar).toBeVisible();

    const focusables = page.locator('a[href], button').filter({ visible: true });
    const total = await focusables.count();
    expect(total).toBeGreaterThan(5);

    for (let i = 0; i < total; i++) {
      // Safari's engine leaves links and buttons out of Tab by default, so there each is focused directly.
      if (browserName === 'webkit') await focusables.nth(i).focus();
      else await page.keyboard.press('Tab');

      // WebKit scrolls a newly focused element into view only after focus() returns, so the positions are read
      // once the next frame has been painted: what the visitor actually sees.
      const { inBar, bottom, barTop } = await page.evaluate(async () => {
        for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
        const active = document.activeElement as HTMLElement;
        const barBox = document.querySelector<HTMLElement>('[data-submit-bar]')!;
        return {
          inBar: barBox.contains(active),
          bottom: active.getBoundingClientRect().bottom,
          barTop: barBox.getBoundingClientRect().top,
        };
      });
      if (!inBar) expect(bottom).toBeLessThanOrEqual(barTop + 0.5);
    }
  });
}
