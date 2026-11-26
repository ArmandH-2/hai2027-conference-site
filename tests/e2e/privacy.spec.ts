import { expect, test } from '@playwright/test';
import { CONTENT_ROUTES } from './routes.ts';

// The site promises visitors no tracking: no third-party requests, no cookies, no local storage.
for (const route of CONTENT_ROUTES) {
  test(route, async ({ page, context, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const requested: string[] = [];
    page.on('request', (request) => requested.push(request.url()));

    await page.goto(route);
    await page.waitForLoadState('networkidle');

    expect(requested.filter((url) => new URL(url).origin !== origin)).toEqual([]);
    expect(await context.cookies()).toEqual([]);
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
  });
}
