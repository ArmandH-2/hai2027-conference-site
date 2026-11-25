/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// getViteConfig makes import.meta.env.BASE_URL match the Astro base inside tests.
export default getViteConfig({
  test: {
    include: ['src/**/*.test.ts', 'tests/unit/**/*.test.ts', 'scripts/**/*.test.ts'],
    passWithNoTests: true,
  },
});
