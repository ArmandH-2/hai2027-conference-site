/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';
import astroConfig from './astro.config.mjs';

const include = ['src/**/*.test.ts', 'tests/unit/**/*.test.ts', 'scripts/**/*.test.ts'];

// Vitest forces Vite's base to "/", so import.meta.env.BASE_URL is "/" in tests unless set here.
// Mirror the Astro base so pagePath yields the real deploy paths.
const env = { BASE_URL: astroConfig.base };

export default getViteConfig({
  test: {
    passWithNoTests: true,
    projects: [
      { extends: true, test: { name: 'default', include, env } },
      // Same date logic from a machine far from Beirut: results must not depend on the local time zone.
      {
        extends: true,
        test: {
          name: 'tz-los-angeles',
          include: ['tests/unit/dates.test.ts', 'tests/unit/schedule.test.ts'],
          env: { ...env, TZ: 'America/Los_Angeles' },
        },
      },
    ],
  },
});
