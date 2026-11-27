import { expect, test } from '@playwright/test';
import { CONTENT_ROUTES } from './routes.ts';

// The site promises visitors no tracking: no third-party requests, no cookies, no local storage.
for (const route of CONTENT_ROUTES) {
  test(route, async ({ page, context, baseURL }) => {
    // Compare hosts, not origins: WebKit applies the CSP's upgrade-insecure-requests to localhost, so the
    // stylesheet is requested as https://localhost:4321/... It is still this server, and the deployed site is https.
    const host = new URL(baseURL!).host;
    const requested: string[] = [];
    page.on('request', (request) => requested.push(request.url()));

    await page.goto(route);
    await page.waitForLoadState('networkidle');

    expect(requested.filter((url) => new URL(url).host !== host)).toEqual([]);
    expect(await context.cookies()).toEqual([]);
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
  });
}
