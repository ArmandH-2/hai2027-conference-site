import { expect, test } from '@playwright/test';

const BASE = '/conferences/hai2027';

test.describe('desktop navigation (1280 px)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('lists the seven pages as plain links, with no menu control', async ({ page }) => {
    await page.goto(`${BASE}/en/dates/`);
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link')).toHaveText([
      'Call for papers',
      'Submit',
      'Key dates',
      'Program',
      'Committees',
      'Venue',
      'Contact',
    ]);
    await expect(nav.getByRole('button')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Menu' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
  });

  test('the current page, and only it, has aria-current', async ({ page }) => {
    await page.goto(`${BASE}/en/dates/`);
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Key dates' })).toHaveAttribute('aria-current', 'page');
    await expect(nav.locator('[aria-current]')).toHaveCount(1);

    await page.goto(`${BASE}/ar/committees/`);
    const arNav = page.getByRole('navigation', { name: 'التنقل الرئيسي' });
    await expect(arNav.getByRole('link', { name: 'اللجان' })).toHaveAttribute('aria-current', 'page');
  });

  test('the home link names the conference and the seal is described in the page language', async ({ page }) => {
    await page.goto(`${BASE}/ar/dates/`);
    const home = page.getByRole('link', { name: /الجامعة الإسلامية في لبنان.*الإنسانية في عصر الذكاء الاصطناعي/ });
    await expect(home).toHaveAttribute('href', `${BASE}/ar/`);
    await expect(page.getByRole('img', { name: 'الجامعة الإسلامية في لبنان' })).toBeVisible();
    await expect(page.getByText('الإنسانية في عصر الذكاء الاصطناعي', { exact: true })).toBeVisible();
  });
});

test.describe('menu dialog (360 px)', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test('closes when a link inside it is followed', async ({ page }) => {
    await page.goto(`${BASE}/en/venue/`);
    await page.getByRole('button', { name: 'Menu' }).click();
    const dialog = page.getByRole('dialog', { name: 'Menu' });
    await dialog.getByRole('link', { name: 'Committees' }).click();
    await expect(page).toHaveURL(/\/en\/committees\/$/);
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden();
  });

  test('opens, keeps focus inside, closes on Esc and returns focus to the Menu button', async ({ page }) => {
    await page.goto(`${BASE}/en/dates/`);
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
    // Below 768 px the title is visually hidden but still names the home link.
    await expect(page.getByRole('link', { name: /Humanity in the Age of Artificial Intelligence/ })).toBeVisible();

    const menu = page.getByRole('button', { name: 'Menu' });
    await menu.click();
    const dialog = page.getByRole('dialog', { name: 'Menu' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await expect(dialog.getByRole('link', { name: 'Key dates' })).toHaveAttribute('aria-current', 'page');
    await expect(dialog.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveText([
      'Home',
      'Call for papers',
      'Submit',
      'Key dates',
      'Program',
      'Committees',
      'Venue',
      'Contact',
    ]);
    await expect(dialog.getByRole('navigation', { name: 'Languages' }).getByRole('link')).toHaveText(['العربية', 'Français']);

    // Focus never leaves the dialog for the page behind it (it may pass through the browser's own controls).
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab');
      const insideOrChrome = await page.evaluate(() => {
        const active = document.activeElement;
        return active === document.body || !!active?.closest('dialog[open]');
      });
      expect(insideOrChrome, `Tab ${i + 1}`).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(menu).toBeFocused();
  });

  test('Close shuts the dialog and returns focus to the Menu button', async ({ page }) => {
    await page.goto(`${BASE}/ar/dates/`);
    const menu = page.getByRole('button', { name: 'القائمة' });
    await menu.click();
    const dialog = page.getByRole('dialog', { name: 'القائمة' });
    await dialog.getByRole('button', { name: 'إغلاق' }).click();
    await expect(dialog).toBeHidden();
    await expect(menu).toBeFocused();
  });

  test.describe('JavaScript off', () => {
    test.use({ javaScriptEnabled: false });

    test('the Menu control is a link to the footer site map', async ({ page }) => {
      await page.goto(`${BASE}/en/dates/`);
      await expect(page.getByRole('link', { name: 'Menu' })).toHaveAttribute('href', '#site-map');
      await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
    });
  });
});
