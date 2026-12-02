import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { submissionUrl } from '../../src/config/site.ts';
import { pagePath } from '../../src/lib/routes.ts';
import { CONTENT_ROUTES } from './routes.ts';

const BASE = '/conferences/hai2027';
const home = (locale: 'ar' | 'en') => `${BASE}${pagePath(locale, 'home')}`;
// Beirut is UTC+2 in winter. Each instant is written in the zone it is about.
const DEC_1_BEIRUT = new Date('2026-12-01T12:00:00+02:00');
const JAN_12_NOON_BEIRUT = new Date('2027-01-12T12:00:00+02:00');

const block = (page: Page) => page.locator('[data-submission-block]');
const bar = (page: Page) => page.locator('[data-submit-bar]');
const shownState = (page: Page) => block(page).locator('[data-panel-state]:visible');

test('on 1 December 2026 the block is open with 42 days left, in body size', async ({ page }) => {
  await page.clock.setFixedTime(DEC_1_BEIRUT);
  await page.goto(home('ar'));
  await expect(shownState(page)).toHaveCount(1);
  await expect(shownState(page)).toHaveAttribute('data-panel-state', 'open');

  const days = block(page).locator('[data-days-until]');
  await expect(days).toHaveText('(42 يومًا متبقيًا)');
  const [daysSize, bodySize] = await days.evaluate((el) => [
    getComputedStyle(el).fontSize,
    getComputedStyle(document.body).fontSize,
  ]);
  expect(daysSize).toBe(bodySize);
});

for (const [locale, text] of [
  ['ar', '(اليوم آخر يوم لاستلام الملخصات)'],
  ['en', '(Today is the last day to submit abstracts)'],
] as const) {
  test(`on the deadline day the ${locale} block says it is the last day`, async ({ page }) => {
    await page.clock.setFixedTime(JAN_12_NOON_BEIRUT);
    await page.goto(home(locale));
    await expect(shownState(page)).toHaveAttribute('data-panel-state', 'open');
    await expect(block(page).locator('[data-days-until]')).toHaveText(text);
  });
}

test.describe('a visitor in Los Angeles', () => {
  test.use({ timezoneId: 'America/Los_Angeles', viewport: { width: 360, height: 640 } });

  test('sees submission closed at 14:30 local on 12 January, already the 13th in Beirut', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-12T14:30:00-08:00'));
    await page.goto(home('en'));
    await expect(shownState(page)).toHaveAttribute('data-panel-state', 'awaiting-decision');
    await expect(shownState(page)).toContainText('Abstract submission closed on 12 January 2027');
    await expect(block(page).getByRole('link', { name: 'Submit an abstract' })).toBeHidden();

    // The deadline has passed, so the bar's call to submit an abstract is gone on every page.
    await page.goto(`${BASE}${pagePath('en', 'dates')}`);
    await expect(bar(page)).toBeHidden();
  });
});

test("the block's button goes straight to the submission form", async ({ page }) => {
  await page.clock.setFixedTime(DEC_1_BEIRUT);
  await page.goto(home('en'));
  const button = shownState(page).getByRole('link', { name: 'Submit an abstract' });
  await expect(button).toHaveAttribute('href', submissionUrl());
  await expect(shownState(page).getByRole('link', { name: 'Read the full call for papers' })).toHaveAttribute(
    'href',
    `${BASE}${pagePath('en', 'call-for-papers')}`,
  );
});

test.describe('at 360 px', () => {
  test.use({ viewport: { width: 360, height: 640 } });

  // The Submit page itself has no bar (pages.spec.ts).
  for (const route of CONTENT_ROUTES.filter((route) => !route.endsWith('/submit/'))) {
    test(`the sticky bar on ${route} links to the Submit page`, async ({ page }) => {
      await page.clock.setFixedTime(DEC_1_BEIRUT);
      await page.goto(route);
      const locale = route.startsWith(`${BASE}/ar/`) ? 'ar' : 'en';
      // A plain locator, since on Home the bar (and so its link) starts out hidden.
      const link = bar(page).locator('a');
      await expect(link).toHaveAttribute('href', `${BASE}${pagePath(locale, 'submit')}`);

      if (route === home(locale)) {
        // The first screen holds the block, so the bar waits until the block has scrolled away.
        await expect(block(page)).toBeInViewport();
        await expect(bar(page)).toBeHidden();
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await expect(block(page)).not.toBeInViewport();
      }
      await expect(bar(page)).toBeVisible();
    });
  }

  test('axe finds nothing with the bar showing', async ({ page }) => {
    await page.clock.setFixedTime(DEC_1_BEIRUT);
    for (const route of [`${BASE}${pagePath('ar', 'dates')}`, `${BASE}${pagePath('en', 'call-for-papers')}`]) {
      await page.goto(route);
      await expect(bar(page)).toBeVisible();
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations).toEqual([]);
    }
  });
});

test('without JavaScript the block shows the absolute deadline and the bar always shows', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 640 } });
  const page = await context.newPage();
  await page.goto(home('en'));

  // The build-time state; the build runs before the deadline, so it is the open one.
  await expect(shownState(page)).toHaveAttribute('data-panel-state', 'open');
  await expect(shownState(page).locator('time[datetime="2027-01-12"]')).toHaveText('12 January 2027');
  const days = block(page).locator('[data-days-until]');
  await expect(days).toBeHidden();
  await expect(days).toHaveText('');
  await expect(block(page)).not.toContainText('()');

  await expect(bar(page)).toBeVisible();
  await context.close();
});
