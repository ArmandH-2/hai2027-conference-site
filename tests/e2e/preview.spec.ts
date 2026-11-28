import { expect, test } from '@playwright/test';
import { CONTENT_ROUTES } from './routes.ts';

// CI serves a normal build: only PUBLIC_PREVIEW=1 builds may carry the noindex tag and the preview line (threat model T12).
for (const route of CONTENT_ROUTES) {
  test(route, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
    await expect(page.locator('.preview-notice')).toHaveCount(0);
  });
}
