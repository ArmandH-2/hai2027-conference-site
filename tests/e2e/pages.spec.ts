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

  test(`venue has the remote participation section the navigation links to (${locale})`, async ({ page }) => {
    await page.goto(`${BASE}/${locale}/venue/#remote`);
    await expect(page.locator('h2#remote')).toBeVisible();
  });
}
