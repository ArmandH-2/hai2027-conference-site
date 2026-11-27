import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://iul.edu.lb',
  base: '/conferences/hai2027/',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'never',
  },
  i18n: {
    locales: ['ar', 'en'],
    defaultLocale: 'ar',
    routing: { prefixDefaultLocale: true },
  },
  // Shiki colours code with inline style attributes, which the CSP blocks; the site shows no code.
  markdown: { syntaxHighlight: false },
  // Threat model T5: the CSP meta on every page. Astro writes script-src and style-src itself,
  // adding a sha256 hash for any inline script or style it emits; the rest is listed here.
  security: {
    csp: {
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
    },
  },
  vite: {
    plugins: [tailwindcss()],
    // Never inline a bundled script into the page: script-src is 'self' only, with no hash to maintain.
    build: { assetsInlineLimit: 0 },
  },
});
