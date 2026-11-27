const BASE = 'http://localhost:4321/conferences/hai2027';

// Home, call for papers and Submit in both locales: the pages visitors land on and the heaviest ones.
const urls = ['ar', 'en'].flatMap((locale) => [`${BASE}/${locale}/`, `${BASE}/${locale}/call-for-papers/`, `${BASE}/${locale}/submit/`]);

const KB = 1024;
/** Page-weight limit in bytes; Lighthouse's resource-summary `size` is the compressed transfer size. */
const atMost = (kilobytes) => ['error', { maxNumericValue: kilobytes * KB }];

module.exports = {
  ci: {
    collect: {
      // staticDistDir cannot serve the site under its base path, so serve the build with the preview server.
      startServerCommand: 'pnpm preview',
      startServerReadyPattern: 'watching for file changes|Local',
      url: urls,
      // 3 runs per URL: a single run on a shared CI runner can report main-thread
      // blocking from runner noise (237 ms TBT on a page with no JavaScript, first CI run).
      // Assertions then judge the best of the 3 runs (LHCI's default aggregation).
      numberOfRuns: 3,
    },
    assert: {
      // Each entry applies to the URLs its pattern matches (a regular expression on the full URL); all that match apply.
      assertMatrix: [
        {
          matchingUrlPattern: '.*',
          assertions: {
            'categories:performance': ['error', { minScore: 0.95 }],
            'categories:accessibility': ['error', { minScore: 1 }],
            'categories:best-practices': ['error', { minScore: 1 }],
            // SEO is asserted per audit: the category score cannot reach 1 while robots-txt is unavailable, and this is stricter than a lowered category minimum.
            'is-crawlable': ['error', { minScore: 1 }],
            'document-title': ['error', { minScore: 1 }],
            'meta-description': ['error', { minScore: 1 }],
            'http-status-code': ['error', { minScore: 1 }],
            'link-text': ['error', { minScore: 1 }],
            'crawlable-anchors': ['error', { minScore: 1 }],
            'image-alt': ['error', { minScore: 1 }],
            hreflang: ['error', { minScore: 1 }],
            canonical: ['error', { minScore: 1 }],
            'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
            'cumulative-layout-shift': ['error', { maxNumericValue: 0.05 }],
            'total-blocking-time': ['error', { maxNumericValue: 100 }],
            // robots-txt: robots.txt belongs to the iul.edu.lb origin root, not this subfolder (IUL IT references our
            // sitemap from theirs), and the audit's in-page fetch is blocked by our own connect-src 'none'.
            'robots-txt': 'off',
            // Page-weight budgets (docs/ux/performance-budget.md) that hold on every page.
            'resource-summary:script:size': atMost(10),
            'resource-summary:stylesheet:size': atMost(25),
            'resource-summary:document:size': atMost(30),
            'resource-summary:image:size': atMost(250),
            'resource-summary:total:count': ['error', { maxNumericValue: 15 }],
            'resource-summary:third-party:count': ['error', { maxNumericValue: 0 }],
          },
        },
        // Fonts: Arabic pages and the English call for papers carry Arabic glyphs; other English pages do not.
        { matchingUrlPattern: '/ar/', assertions: { 'resource-summary:font:size': atMost(240) } },
        { matchingUrlPattern: '/en/call-for-papers/$', assertions: { 'resource-summary:font:size': atMost(240) } },
        { matchingUrlPattern: '/en/(?!call-for-papers/)', assertions: { 'resource-summary:font:size': atMost(120) } },
        // Home pages end at the locale folder.
        { matchingUrlPattern: '/(ar|en)/$', assertions: { 'resource-summary:total:size': atMost(300) } },
      ],
    },
    // Reports stay on this machine; nothing is uploaded to a public storage.
    upload: { target: 'filesystem', outputDir: '.lighthouseci' },
  },
};
