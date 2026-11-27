import { expect, test } from '@playwright/test';
import { site } from '../../src/config/site.ts';
import { t } from '../../src/i18n/index.ts';
import { PAGES, pagePath } from '../../src/lib/routes.ts';
import { CONTENT_ROUTES } from './routes.ts';

const BASE = '/conferences/hai2027';
const TAGLINE = 'معرفة تتجدّد… وإنسانية تقود';

for (const route of CONTENT_ROUTES) {
  test(`footer on ${route}`, async ({ page }) => {
    await page.goto(route);
    const footer = page.locator('footer.site-footer');
    const isArabic = route.startsWith(`${BASE}/ar/`);

    // The contact link carries the configured address, wrapped for bidi isolation.
    const mail = footer.locator('a[href^="mailto:"]');
    await expect(mail).toHaveAttribute('href', `mailto:${site.contactEmail}`);
    await expect(mail.locator('bdi[lang="en"][dir="ltr"]')).toHaveText(site.contactEmail);
    if (site.phone === null) await expect(footer.locator('a[href^="tel:"]')).toHaveCount(0);

    // The site map is the no-JS navigation: it holds a link to every page of this locale.
    const map = page.locator('nav#site-map');
    await expect(map).toHaveCount(1);
    for (const target of PAGES) {
      await expect(map.locator(`a[href="${BASE}${pagePath(isArabic ? 'ar' : 'en', target)}"]`).first()).toBeAttached();
    }
    // It names pages by their titles ("Key dates"), not the header's shorter labels ("Dates").
    const locale = isArabic ? 'ar' : 'en';
    await expect(map.locator(`a[href="${BASE}${pagePath(locale, 'dates')}"]`)).toHaveText(t(locale).pages.dates);
    await expect(map.locator(`a[href^="${BASE}/${isArabic ? 'en' : 'ar'}/"]`)).toHaveCount(0);
    await expect(map.locator('a[aria-current="page"]')).toHaveCount(1);
    await expect(map.locator('a[aria-current="page"]')).toHaveAttribute('href', route);

    // The about block names the conference by its full title, subtitle included.
    const brand = t(isArabic ? 'ar' : 'en').brand;
    await expect(footer.locator('.site-footer__title')).toContainText(`${brand.title}: ${brand.subtitle}`);

    // The tagline belongs to the Arabic site only.
    await expect(footer.getByText(TAGLINE)).toHaveCount(isArabic ? 1 : 0);
    await expect(page.getByText(TAGLINE)).toHaveCount(isArabic ? 1 : 0);
  });
}

test('the no-JS menu link lands on the site map', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
  const page = await context.newPage();
  await page.goto(`${BASE}/en/dates/`);
  const menu = page.getByRole('link', { name: 'Menu' });
  await expect(menu).toHaveAttribute('href', '#site-map');
  await context.close();
});
