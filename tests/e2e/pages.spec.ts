import { expect, test } from '@playwright/test';

const BASE = '/conferences/hai2027';
const LOCALES = ['ar', 'en'] as const;
const themes = (page: import('@playwright/test').Page) => page.locator('details[data-theme]');

for (const locale of LOCALES) {
  test(`call for papers: all six theme anchors resolve, and wide screens show every theme open (${locale})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${BASE}/${locale}/call-for-papers/`);
    for (let id = 1; id <= 6; id++) await expect(page.locator(`#theme-${id}`)).toHaveCount(1);
    await expect(page.locator('details[data-theme][open]')).toHaveCount(6);
  });

  test(`call for papers on a phone opens only the theme the address points to (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`${BASE}/${locale}/call-for-papers/#theme-4`);
    await expect(page.locator('details[data-theme][open]')).toHaveCount(1);
    await expect(themes(page).nth(3)).toHaveAttribute('open', '');
    await expect(page.locator('#theme-4')).toBeInViewport();
  });

  test(`call for papers on a phone opens the first theme by default (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`${BASE}/${locale}/call-for-papers/`);
    await expect(page.locator('details[data-theme][open]')).toHaveCount(1);
    await expect(themes(page).first()).toHaveAttribute('open', '');
  });

  // Where the themes fold, one is open at a time. Opening the second closes the first, which sits above it, and the
  // heading the reader clicked stays where it was instead of jumping up by the first theme's height.
  for (const [where, route, viewport] of [
    ['Home', 'home', { width: 1280, height: 900 }],
    ['the call on a phone', 'call-for-papers', { width: 360, height: 740 }],
  ] as const) {
    test(`on ${where}, opening a theme closes the open one and keeps the clicked heading in place (${locale})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`${BASE}/${locale}/${route === 'home' ? '' : `${route}/`}`);
      const all = page.locator('.theme-list > li > details');
      if (!(await all.first().evaluate((details: HTMLDetailsElement) => details.open))) {
        await all.first().locator('summary').click();
        // Let that click's toggle event run first: until it does, the page keeps its scroll position for the clicked
        // heading and would undo the scroll below, which no reader can make within those few milliseconds.
        await expect(all.first()).toHaveAttribute('open', '');
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      }
      const second = all.nth(1).locator('summary');
      await second.evaluate((summary) => window.scrollTo(0, summary.getBoundingClientRect().top + window.scrollY - 400));
      const before = await second.evaluate((summary) => summary.getBoundingClientRect().top);
      await second.click();
      await expect(all.nth(1)).toHaveAttribute('open', '');
      await expect(page.locator('.theme-list > li > details[open]')).toHaveCount(1);
      const after = await second.evaluate((summary) => summary.getBoundingClientRect().top);
      expect(Math.abs(after - before)).toBeLessThan(2);
    });
  }

  test(`call for papers: the sticky bar steps aside for the closing call to action (${locale}, 360 px)`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`${BASE}/${locale}/call-for-papers/`);
    const bar = page.locator('[data-submit-bar]');
    await expect(bar).toBeVisible();
    await page.locator('.call__end').scrollIntoViewIfNeeded();
    await expect(bar).toBeHidden();
  });

  test(`the Submit page has no sticky bar, since the bar leads to it (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`${BASE}/${locale}/submit/`);
    await expect(page.locator('[data-submit-bar]')).toHaveCount(0);
  });

  test(`committees: a table on wide screens and a definition list on phones, never both (${locale})`, async ({ page }) => {
    await page.goto(`${BASE}/${locale}/committees/`);
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(page.locator('table.committee')).toBeVisible();
    await expect(page.locator('dl.committee')).toBeHidden();
    await page.setViewportSize({ width: 360, height: 740 });
    await expect(page.locator('table.committee')).toBeHidden();
    await expect(page.locator('dl.committee')).toBeVisible();
  });

  test(`venue has its remote participation section (${locale})`, async ({ page }) => {
    await page.goto(`${BASE}/${locale}/venue/#remote`);
    await expect(page.locator('h2#remote')).toBeVisible();
  });
}
