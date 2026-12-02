// Visual goldens (ADR 0007): every page at the four review widths, in both engines. The goldens are made on Linux by
// the "Visual goldens" workflow, because fonts render differently on Windows and macOS; compare there, not locally.
import { expect, test } from '@playwright/test';
import { CONTENT_ROUTES } from '../e2e/routes.ts';

const WIDTHS = [360, 768, 1280, 1920] as const;

/**
 * A fixed moment while submissions are open, so the countdown and the submission block draw the same text on every
 * run. The page scripts redraw from the clock, whatever day the site was built.
 */
const FROZEN_NOW = new Date('2026-12-15T10:00:00+02:00');

for (const route of CONTENT_ROUTES) {
  for (const width of WIDTHS) {
    test(`${route} at ${width} px`, async ({ page }) => {
      await page.clock.setFixedTime(FROZEN_NOW);
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const name = `${route.replace(/^\/|\/$/g, '').replaceAll('/', '-')}-${width}.png`;
      await expect(page).toHaveScreenshot(name, { fullPage: true });
    });
  }
}
