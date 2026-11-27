import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  // HTTPS, as deployed. The certificate is made for each run, so the browsers are told to accept it.
  use: { baseURL: `https://localhost:${PORT}`, ignoreHTTPSErrors: true },
  // Serves the built site (run `pnpm build` first), exactly as the deployed files will be.
  webServer: {
    command: 'node tests/e2e/https-preview.ts',
    url: `https://localhost:${PORT}/conferences/hai2027/`,
    ignoreHTTPSErrors: true,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
