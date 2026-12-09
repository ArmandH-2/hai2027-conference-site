// Visual goldens (ADR 0007): every page as most readers meet it, a phone in WebKit (iPhone Safari) and a desktop in
// Chromium. All four widths in both engines came to 176 full-page images and 42 MB per update, too heavy to keep in
// git; the e2e suite still covers both engines at every width. The goldens are made on Linux by the "Visual goldens"
// workflow, because fonts render differently on Windows and macOS; compare there, not locally.
import { expect, test } from '@playwright/test';
import { CONTENT_ROUTES, ROOT } from '../e2e/routes.ts';

const WIDTH_BY_ENGINE: Record<string, number> = { webkit: 360, chromium: 1280 };

/**
 * A fixed moment while submissions are open, so the submission block draws the same state on every run. The page
 * scripts redraw from the clock, whatever day the site was built.
 */
const FROZEN_NOW = new Date('2026-12-15T10:00:00+02:00');

// Every Arabic and English page, and the French call.
for (const route of [...CONTENT_ROUTES, `${ROOT}fr/`]) {
  test(route, async ({ page }, testInfo) => {
    const width = WIDTH_BY_ENGINE[testInfo.project.name];
    if (width === undefined) return test.skip(true, `no golden width for ${testInfo.project.name}`);
    await page.clock.setFixedTime(FROZEN_NOW);
    await page.setViewportSize({ width, height: 900 });
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    const name = `${route.replace(/^\/|\/$/g, '').replaceAll('/', '-')}-${width}.png`;
    await expect(page).toHaveScreenshot(name, { fullPage: true });
  });
}
