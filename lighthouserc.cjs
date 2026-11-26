const BASE = 'http://localhost:4321/conferences/hai2027';

// Home, call for papers and Submit in both locales: the pages visitors land on and the heaviest ones.
const urls = ['ar', 'en'].flatMap((locale) => [`${BASE}/${locale}/`, `${BASE}/${locale}/call-for-papers/`, `${BASE}/${locale}/submit/`]);

module.exports = {
  ci: {
    collect: {
      // staticDistDir cannot serve the site under its base path, so serve the build with the preview server.
      startServerCommand: 'pnpm preview',
      startServerReadyPattern: 'watching for file changes|Local',
      url: urls,
      numberOfRuns: 1,
      settings: { budgetsFile: 'budget.json' },
    },
    assert: {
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
        'hreflang': ['error', { minScore: 1 }],
        'canonical': ['error', { minScore: 1 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.05 }],
        'total-blocking-time': ['error', { maxNumericValue: 100 }],
        'performance-budget': 'error',
        // robots-txt: robots.txt belongs to the iul.edu.lb origin root, not this subfolder (IUL IT references our
        // sitemap from theirs), and the audit's in-page fetch is blocked by our own connect-src 'none'.
        'robots-txt': 'off',
      },
    },
    // Reports stay on this machine; nothing is uploaded to a public storage.
    upload: { target: 'filesystem', outputDir: '.lighthouseci' },
  },
};
