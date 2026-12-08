import { expect, test } from '@playwright/test';
import { milestones } from '../../src/config/dates.ts';
import { pagePath } from '../../src/lib/routes.ts';

const BASE = '/conferences/hai2027';
const home = (locale: 'ar' | 'en') => `${BASE}${pagePath(locale, 'home')}`;
const DEC_1_BEIRUT = new Date('2026-12-01T12:00:00+02:00');
// The official sub-topic count of each theme (official page, 8 Dec 2026).
const TOPICS = [7, 7, 9, 6, 6, 5];

for (const locale of ['ar', 'en'] as const) {
  test.describe(`${locale} home`, () => {
    test('lists the 6 themes with all their sub-topics', async ({ page }) => {
      await page.goto(home(locale));
      const themes = page.locator('.theme-list > li > details');
      await expect(themes).toHaveCount(6);
      for (const [index, count] of TOPICS.entries()) {
        await expect(themes.nth(index).locator('ul > li')).toHaveCount(count);
      }
      await themes.first().locator('summary').click();
      await expect(themes.first().locator('ul > li').first()).toBeVisible();
    });

    test('marks the abstract deadline as next on 1 December 2026', async ({ page }) => {
      await page.clock.setFixedTime(DEC_1_BEIRUT);
      await page.goto(home(locale));
      const rows = page.locator('.dates-table tbody tr');
      await expect(rows).toHaveCount(5);
      await expect(rows.locator('td:first-child time[datetime]')).toHaveCount(5);
      await expect(rows.first().locator('time')).toHaveAttribute('datetime', milestones.abstractDeadline);

      const marked = page.locator('.dates-table__next:visible');
      await expect(marked).toHaveCount(1);
      await expect(rows.first().locator('.dates-table__next')).toBeVisible();
      await expect(rows.first().locator('.dates-table__next')).toHaveText(locale === 'ar' ? '(التالي)' : '(next)');
      const weight = await rows.first().locator('td').first().evaluate((el) => getComputedStyle(el).fontWeight);
      expect(Number(weight)).toBeGreaterThanOrEqual(600);
    });

    test('moves the next marker once the abstract deadline has passed in Beirut', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2027-01-13T00:30:00+02:00'));
      await page.goto(home(locale));
      await expect(page.locator('.dates-table__next:visible')).toHaveCount(1);
      await expect(page.locator('.dates-table tbody tr').nth(1).locator('.dates-table__next')).toBeVisible();
    });

    test('describes the conference as a schema.org Event', async ({ page }) => {
      await page.goto(home(locale));
      const blocks = page.locator('script[type="application/ld+json"]');
      await expect(blocks).toHaveCount(1);
      const event = JSON.parse((await blocks.textContent()) ?? '');
      expect(event).toMatchObject({
        '@type': 'Event',
        startDate: '2027-03-17',
        endDate: '2027-03-18',
        isAccessibleForFree: true,
      });
    });

    test.describe('at 360 px', () => {
      test.use({ viewport: { width: 360, height: 640 } });

      test('puts the submission block right after the title', async ({ page }) => {
        await page.goto(home(locale));
        const order = await page
          .locator('.home-hero > *')
          .evaluateAll((els) => els.map((el) => el.tagName.toLowerCase() + (el.matches('[data-submission-block]') ? '.block' : '')));
        expect(order).toEqual(['h1', 'div.block', 'p', 'dl']);
        const [title, block] = await Promise.all([
          page.locator('h1').boundingBox(),
          page.locator('[data-submission-block]').boundingBox(),
        ]);
        expect(block!.y).toBeGreaterThan(title!.y + title!.height - 1);
        await expect(page.locator('[data-submission-block]')).toBeInViewport();
      });
    });
  });
}

test('other pages carry no JSON-LD', async ({ page }) => {
  await page.goto(`${BASE}${pagePath('en', 'dates')}`);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});
