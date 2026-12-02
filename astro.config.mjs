import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// `pnpm build:single` (scripts/build-single.ts, ADR 0006) builds the two fallback files into a scratch folder:
// file names instead of folders, the stylesheet inlined, and no CSP meta, because the builder writes the file's own
// policy once it has inlined everything else. Nothing else changes, so both builds render the same components.
const single = process.env.SINGLE_FILE === '1';

/** Threat model T5: the CSP meta on every page of the site. */
const siteCsp = {
  // Astro writes script-src and style-src itself, adding a sha256 hash for any inline script or style it emits;
  // the rest is listed here.
  scriptDirective: { resources: ["'self'"] },
  styleDirective: { resources: ["'self'"] },
  directives: [
    "default-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'none'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
    'upgrade-insecure-requests',
  ],
};

export default defineConfig({
  site: 'https://iul.edu.lb',
  base: '/conferences/hai2027/',
  output: 'static',
  outDir: single ? './dist-single/build' : './dist',
  trailingSlash: single ? 'ignore' : 'always',
  build: {
    format: single ? 'file' : 'directory',
    inlineStylesheets: single ? 'always' : 'never',
  },
  i18n: {
    locales: ['ar', 'en'],
    defaultLocale: 'ar',
    routing: { prefixDefaultLocale: true },
  },
  // Shiki colours code with inline style attributes, which the CSP blocks; the site shows no code.
  markdown: { syntaxHighlight: false },
  security: { csp: single ? false : siteCsp },
  // sitemap-index.xml and sitemap-0.xml, each page with its language twins as xhtml:link alternates
  // (docs/ux/seo-and-social.md). Only the pages under ar/ and en/: the root page redirects and the 404 has no address.
  // The French call (FR_PUBLISHED in src/lib/routes.ts) joins both lists when it is published.
  integrations: single
    ? []
    : [
        sitemap({
          filter: (page) => /\/(?:ar|en)\//.test(new URL(page).pathname),
          i18n: { defaultLocale: 'ar', locales: { ar: 'ar', en: 'en' } },
        }),
      ],
  vite: {
    plugins: [tailwindcss()],
    // Never inline a bundled script into the page: script-src is 'self' only, with no hash to maintain.
    build: { assetsInlineLimit: 0 },
  },
});
