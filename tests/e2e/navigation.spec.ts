import { expect, test, type Page } from '@playwright/test';

const BASE = '/conferences/hai2027';

/** Tab until `name` has focus. Safari's engine leaves buttons and links out of Tab by default, so there it is focused directly. */
async function tabTo(page: Page, browserName: string, name: string): Promise<void> {
  const target = page.getByRole('button', { name, exact: true });
  if (browserName === 'webkit') {
    await target.focus();
    return;
  }
  for (let i = 0; i < 20 && !(await target.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
}

test.describe('desktop navigation (1280 px)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('Tab reaches About, Enter expands it, Esc collapses it and keeps focus on the button', async ({
    page,
    browserName,
  }) => {
    await page.goto(`${BASE}/en/dates/`);
    const nav = page.getByRole('navigation', { name: 'Main' });
    const about = nav.getByRole('button', { name: 'About' });
    await expect(page.getByRole('link', { name: 'Menu' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();

    await tabTo(page, browserName, 'About');
    await expect(about).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Enter');
    await expect(about).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link', { name: 'Committees' })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(about).toHaveAttribute('aria-expanded', 'false');
    await expect(nav.getByRole('link', { name: 'Committees' })).toBeHidden();
    await expect(about).toBeFocused();
  });

  test('Space toggles, one list is open at a time, and a click outside closes it', async ({ page }) => {
    await page.goto(`${BASE}/en/dates/`);
    const nav = page.getByRole('navigation', { name: 'Main' });
    const about = nav.getByRole('button', { name: 'About' });
    const attend = nav.getByRole('button', { name: 'Attend' });

    await about.focus();
    await page.keyboard.press('Space');
    await expect(about).toHaveAttribute('aria-expanded', 'true');
    await attend.click();
    await expect(attend).toHaveAttribute('aria-expanded', 'true');
    await expect(about).toHaveAttribute('aria-expanded', 'false');
    await expect(nav.getByRole('link', { name: 'Remote participation' })).toHaveAttribute(
      'href',
      `${BASE}/en/venue/#remote`,
    );

    // A spot on the page well below the open list.
    await page.mouse.click(640, 700);
    await expect(attend).toHaveAttribute('aria-expanded', 'false');
  });

  test('nothing opens on hover', async ({ page }) => {
    await page.goto(`${BASE}/en/dates/`);
    const about = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'About' });
    await about.hover();
    await expect(about).toHaveAttribute('aria-expanded', 'false');
  });

  test('the current page has aria-current, and its group button is marked', async ({ page }) => {
    await page.goto(`${BASE}/en/dates/`);
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Dates' })).toHaveAttribute('aria-current', 'page');
    await expect(nav.locator('[aria-current]')).toHaveCount(1);

    await page.goto(`${BASE}/ar/committees/`);
    const arNav = page.getByRole('navigation', { name: 'التنقل الرئيسي' });
    const about = arNav.getByRole('button', { name: 'عن المؤتمر' });
    await expect(about).toHaveAttribute('data-current', '');
    await about.click();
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

  test('closes when a link inside it is followed, even a same-page anchor', async ({ page }) => {
    await page.goto(`${BASE}/en/venue/`);
    await page.getByRole('button', { name: 'Menu' }).click();
    const dialog = page.getByRole('dialog', { name: 'Menu' });
    await dialog.getByRole('link', { name: 'Remote participation' }).click();
    await expect(page).toHaveURL(/\/en\/venue\/#remote$/);
    await expect(dialog).toBeHidden();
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
    await expect(dialog.getByRole('link', { name: 'Dates' })).toHaveAttribute('aria-current', 'page');
    await expect(dialog.getByRole('list', { name: 'Attend' }).getByRole('link')).toHaveText([
      'Register to attend',
      'Venue and travel',
      'Remote participation',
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
