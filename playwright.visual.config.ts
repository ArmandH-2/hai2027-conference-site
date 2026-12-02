// Visual goldens (`pnpm visual`): the e2e setup, pointed at tests/visual. Kept out of `pnpm e2e` because the goldens
// only match on Linux, where the "Visual goldens" workflow makes and checks them.
import { defineConfig } from '@playwright/test';
import base from './playwright.config.ts';

export default defineConfig({
  ...base,
  testDir: 'tests/visual',
  snapshotPathTemplate: '{testDir}/goldens/{projectName}/{arg}{ext}',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.002 },
  },
});
