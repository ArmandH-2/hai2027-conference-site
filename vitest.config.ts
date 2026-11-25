/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig makes import.meta.env.BASE_URL match the Astro base inside tests.
const include = ['src/**/*.test.ts', 'tests/unit/**/*.test.ts', 'scripts/**/*.test.ts'];

export default getViteConfig({
  test: {
    passWithNoTests: true,
    projects: [
      { extends: true, test: { name: 'default', include } },
      // Same date logic from a machine far from Beirut: results must not depend on the local time zone.
      {
        extends: true,
        test: {
          name: 'tz-los-angeles',
          include: ['tests/unit/dates.test.ts', 'tests/unit/schedule.test.ts'],
          env: { TZ: 'America/Los_Angeles' },
        },
      },
    ],
  },
});
