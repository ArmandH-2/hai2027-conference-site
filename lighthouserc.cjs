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
        'categories:seo': ['error', { minScore: 1 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.05 }],
        'total-blocking-time': ['error', { maxNumericValue: 100 }],
        'performance-budget': 'error',
      },
    },
    // Reports stay on this machine; nothing is uploaded to a public storage.
    upload: { target: 'filesystem', outputDir: '.lighthouseci' },
  },
};
