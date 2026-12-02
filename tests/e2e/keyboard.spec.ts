// Keyboard pass (release audit, WCAG 2.1.1 and 2.4.7): on every page, Tab alone reaches every visible link and
// control, and each one shows a focus ring when it gets there.
import { expect, test } from '@playwright/test';
import { CONTENT_ROUTES } from './routes.ts';

const INTERACTIVE = 'a[href], button, summary, input, select, textarea, [tabindex]:not([tabindex="-1"])';

for (const width of [360, 1280]) {
  for (const route of CONTENT_ROUTES) {
    test(`${route} at ${width} px: Tab reaches every control, with a visible ring`, async ({ page, browserName }) => {
      // WebKit's default skips links on Tab (Safari's own setting), so its order is not the one to audit.
      test.skip(browserName !== 'chromium', 'Tab order audited in Chromium');
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);

      const reached = new Set<string>();
      const unringed: string[] = [];
      for (let presses = 0; presses < 400; presses++) {
        await page.keyboard.press('Tab');
        // Two frames, as a person's pace allows: the sticky bar appears from an IntersectionObserver report once the
        // page has scrolled with the focus, and an instant next Tab would leave before it shows.
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        const focused = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          el.setAttribute('data-kb', el.getAttribute('data-kb') ?? String(Math.random()));
          const style = getComputedStyle(el);
          const ring = style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) > 0;
          return { id: el.getAttribute('data-kb')!, ring, label: `${el.tagName} ${el.textContent?.trim().slice(0, 40)}` };
        });
        if (!focused || reached.has(focused.id)) break;
        reached.add(focused.id);
        if (!focused.ring) unringed.push(focused.label);
      }

      const missed = await page.locator(INTERACTIVE).evaluateAll(
        (els, ids) =>
          els
            .filter((el) => (el as HTMLElement).checkVisibility({ visibilityProperty: true }) && !ids.includes(el.getAttribute('data-kb') ?? ''))
            .map((el) => `${el.tagName} ${el.textContent?.trim().slice(0, 40)}`),
        [...reached],
      );
      expect(missed, 'visible controls Tab never reached').toEqual([]);
      expect(unringed, 'controls without a focus ring').toEqual([]);
    });
  }
}
