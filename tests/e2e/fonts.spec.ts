import { expect, test } from '@playwright/test';
import { CONTENT_ROUTES } from './routes.ts';

// Performance budget: each page downloads only its own script's fonts. An Arabic page never needs IBM Plex
// Serif; a Latin page needs no Arabic face.
const fontFile = (url: string) => new URL(url).pathname.split('/').pop() ?? '';

for (const route of CONTENT_ROUTES) {
  test(route, async ({ page }) => {
    const fonts: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'font') fonts.push(fontFile(request.url()));
    });

    await page.goto(route);
    await page.waitForLoadState('networkidle');

    const forbidden = route.includes('/ar/') ? /^ibm-plex-serif-/ : /-arabic-/;
    expect(fonts.filter((file) => forbidden.test(file))).toEqual([]);
  });
}
