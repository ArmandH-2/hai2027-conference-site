import { expect, test, type Page } from '@playwright/test';
import { CONTENT_ROUTES } from './routes.ts';

const BASE = '/conferences/hai2027';
const ARABIC_ROUTES = CONTENT_ROUTES.filter((route) => route.startsWith(`${BASE}/ar/`));
const ENGLISH_ROUTES = CONTENT_ROUTES.filter((route) => route.startsWith(`${BASE}/en/`));

test('the skip link is the first Tab stop and moves focus to the main content', async ({ page, browserName }) => {
  await page.goto(`${BASE}/en/dates/`);
  const skip = page.getByRole('link', { name: 'Skip to content' });
  // Safari's engine leaves links out of Tab by default, so there the Tab order is checked in Chromium only.
  if (browserName === 'webkit') await skip.focus();
  else await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test.describe('language links', () => {
  test('an English page offers Arabic and French, each name in its own language', async ({ page }) => {
    await page.goto(`${BASE}/en/dates/`);
    const arabic = page.getByRole('link', { name: 'العربية' });
    await expect(arabic).toHaveAttribute('lang', 'ar');
    await expect(arabic).toHaveAttribute('hreflang', 'ar');
    await expect(arabic).toHaveAttribute('dir', 'rtl');
    await expect(arabic).toHaveAttribute('href', `${BASE}/ar/dates/`);
    const french = page.getByRole('link', { name: 'Français' });
    await expect(french).toHaveAttribute('lang', 'fr');
    await expect(french).toHaveAttribute('hreflang', 'fr');
    await expect(french).toHaveAttribute('href', `${BASE}/fr/`);
  });

  test('switching keeps the page, in both directions', async ({ page }) => {
    await page.goto(`${BASE}/ar/dates/`);
    const english = page.getByRole('navigation', { name: 'اللغات' }).getByRole('link', { name: 'English' });
    await expect(english).toHaveAttribute('lang', 'en');
    await expect(english).toHaveAttribute('hreflang', 'en');
    await expect(english).toHaveAttribute('dir', 'ltr');
    await english.click();
    await expect(page).toHaveURL(`${BASE}/en/dates/`);
    await page.getByRole('link', { name: 'العربية' }).click();
    await expect(page).toHaveURL(`${BASE}/ar/dates/`);
  });

  test('an English page requests no Arabic web font', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (request) => requested.push(request.url()));
    await page.goto(`${BASE}/en/`);
    await page.waitForLoadState('networkidle');
    expect(requested.filter((url) => /arabic/i.test(url))).toEqual([]);
  });
});

test.describe('English suggestion on Arabic pages', () => {
  test.describe('English-first browser', () => {
    test.use({ locale: 'en-US' });

    test('appears with a link to the English twin, and dismiss hides it', async ({ page }) => {
      await page.goto(`${BASE}/ar/dates/`);
      const link = page.getByRole('link', { name: 'Read this page in English' });
      await expect(link).toBeVisible();
      await expect(link.locator('xpath=..')).toHaveAttribute('lang', 'en');
      await expect(link.locator('xpath=..')).toHaveAttribute('dir', 'ltr');
      await expect(link).toHaveAttribute('href', `${BASE}/en/dates/`);
      await page.getByRole('button', { name: 'Hide' }).click();
      await expect(link).toBeHidden();
      await expect(page.locator('#main')).toBeFocused();
    });

    for (const route of ENGLISH_ROUTES) {
      test(`never on ${route}`, async ({ page }) => {
        await page.goto(route);
        await page.waitForLoadState('networkidle');
        await expect(page.getByRole('link', { name: 'Read this page in English' })).toHaveCount(0);
      });
    }

    for (const route of ARABIC_ROUTES) {
      test(`stores nothing on ${route}`, async ({ page, context }) => {
        await page.goto(route);
        await page.getByRole('button', { name: 'Hide' }).click();
        expect(await context.cookies()).toEqual([]);
        expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
      });
    }
  });

  test.describe('language list set by hand', () => {
    /** Replaces navigator.languages before any page script runs. */
    const preferLanguages = (page: Page, languages: string[]) =>
      page.addInitScript((list) => {
        Object.defineProperty(Navigator.prototype, 'languages', { get: () => list });
      }, languages);

    test('English ahead of Arabic, after another language, shows it', async ({ page }) => {
      await preferLanguages(page, ['fr-FR', 'en-US', 'ar']);
      await page.goto(`${BASE}/ar/dates/`);
      await expect(page.getByRole('link', { name: 'Read this page in English' })).toBeVisible();
    });

    test('an empty list shows nothing', async ({ page }) => {
      await preferLanguages(page, []);
      await page.goto(`${BASE}/ar/dates/`);
      await page.waitForLoadState('networkidle');
      await expect(page.getByRole('link', { name: 'Read this page in English' })).toBeHidden();
    });

    test('appearing moves nothing on the page', async ({ page, browserName }) => {
      test.skip(browserName === 'webkit', 'WebKit has no Layout Instability API');
      await page.setViewportSize({ width: 360, height: 800 });
      await preferLanguages(page, ['en-US', 'ar']);
      // A slow script, as on a phone network: a page that paints its content before the script runs would shift.
      await page.route('**/lang-suggest.*.js', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        await route.continue();
      });
      await page.addInitScript(() => {
        const win = window as typeof window & { layoutShift: number };
        win.layoutShift = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
            if (!entry.hadRecentInput) win.layoutShift += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(`${BASE}/ar/dates/`);
      await expect(page.getByRole('link', { name: 'Read this page in English' })).toBeVisible();
      await page.waitForLoadState('networkidle');
      const shift = await page.evaluate(() => (window as typeof window & { layoutShift: number }).layoutShift);
      // Revealing the line after the content had painted measured about 0.01 with only a heading below the header,
      // so next to nothing is allowed.
      expect(shift).toBeLessThan(0.001);
    });
  });

  test.describe('Arabic-first browser', () => {
    test.use({ locale: 'ar-LB' });

    test('shows nothing', async ({ page }) => {
      await page.goto(`${BASE}/ar/dates/`);
      await page.waitForLoadState('networkidle');
      await expect(page.getByRole('link', { name: 'Read this page in English' })).toBeHidden();
    });
  });

  test.describe('JavaScript off', () => {
    test.use({ locale: 'en-US', javaScriptEnabled: false });

    test('shows nothing', async ({ page }) => {
      await page.goto(`${BASE}/ar/dates/`);
      await expect(page.getByRole('link', { name: 'Read this page in English' })).toBeHidden();
      await expect(page.getByRole('navigation', { name: 'اللغات' })).toBeVisible();
    });
  });
});
