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

/**
 * Where the site is served: the origin and the folder under it. IUL IT can build for another address without editing
 * code, e.g. `SITE_ORIGIN=https://www.iul.edu.lb SITE_BASE=/hai2027/ pnpm build` (docs/runbooks/deploy.md). Every
 * absolute URL, the sitemap, the CSP checks and the built-site guard read these two values.
 */
const site = process.env.SITE_ORIGIN || 'https://iul.edu.lb';
const base = `/${(process.env.SITE_BASE || '/conferences/hai2027/').replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');

/** The call for papers in each language, for the sitemap: the same set every hreflang list carries. */
const callForPapers = [
  { lang: 'ar', path: 'ar/call-for-papers/' },
  { lang: 'en', path: 'en/call-for-papers/' },
  { lang: 'fr', path: 'fr/' },
].map(({ lang, path }) => ({ lang, url: new URL(base + path, site).href }));

export default defineConfig({
  site,
  base,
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
  // (docs/ux/seo-and-social.md). Only the pages under ar/, en/ and fr/: the root page redirects and the 404 has no
  // address. French is not an i18n locale here: the plugin pairs pages by the path after the locale, so /fr/ would
  // become a twin of the two home pages. The call for papers is the one page with a French twin, set in `serialize`.
  integrations: single
    ? []
    : [
        sitemap({
          filter: (page) => /\/(?:ar|en|fr)\//.test(new URL(page).pathname),
          i18n: { defaultLocale: 'ar', locales: { ar: 'ar', en: 'en' } },
          serialize: (item) => (callForPapers.some(({ url }) => url === item.url) ? { ...item, links: callForPapers } : item),
        }),
      ],
  vite: {
    plugins: [tailwindcss()],
    // Never inline a bundled script into the page: script-src is 'self' only, with no hash to maintain.
    build: { assetsInlineLimit: 0 },
  },
});
