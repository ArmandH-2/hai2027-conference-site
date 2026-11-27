import { expect, test } from '@playwright/test';
import { parseThemes, TOKENS_CSS } from '../lib/tokens.ts';
import { CONTENT_ROUTES } from './routes.ts';

/** `#RRGGBB` as browsers report a computed colour. */
function rgb(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

const PAPER = parseThemes(TOKENS_CSS).light.get('--paper');

// A page whose stylesheet fails to load still renders and still passes most checks, so test it directly:
// the body takes the paper colour only from the site's stylesheet.
test.describe('stylesheet', () => {
  test.use({ colorScheme: 'light' });

  for (const route of CONTENT_ROUTES) {
    test(route, async ({ page }) => {
      expect(PAPER, '--paper is not a hex colour in tokens.css').toBeDefined();
      await page.goto(route);
      const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(background).toBe(rgb(PAPER ?? ''));
    });
  }
});
