// The single-file inliner (scripts/lib/single-file.ts): what it moves into the file, and the policy it writes.
import { load } from 'cheerio';
import { describe, expect, it } from 'vitest';
import { ALLOWED_HOSTS } from '../../src/config/links';
import { checkHtml } from '../../scripts/lib/dist-rules';
import { toSingleFile } from '../../scripts/lib/single-file';

const A = '/conferences/hai2027/_astro/';
const ASSETS: Record<string, string> = {
  [`${A}entry.js`]: `import"./schedule.js";import"./themes.js";`,
  [`${A}bar.js`]: `import"./schedule.js";document.body.dataset.bar='1';`,
  [`${A}schedule.js`]: `document.body.dataset.schedule='1';`,
  [`${A}themes.js`]: `document.body.dataset.themes='1';`,
  [`${A}seal-1x.webp`]: 'one',
  [`${A}seal-2x.webp`]: 'two',
  [`${A}ibm-plex-serif-latin-400-normal.woff2`]: 'serif',
  [`${A}ibm-plex-sans-arabic-arabic-600-normal.woff2`]: 'arabic',
  ['/conferences/hai2027/favicon.svg']: '<svg/>',
};
const read = (path: string) => {
  const asset = ASSETS[path];
  if (asset === undefined) throw new Error(`no asset ${path}`);
  return Buffer.from(asset);
};

const BUILT = `<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="utf-8">
<title>HAI 2027</title><meta name="description" content="Call.">
<link rel="canonical" href="https://iul.edu.lb/wp-content/uploads/2026/12/hai2027-en.html">
<link rel="alternate" hreflang="ar" href="https://iul.edu.lb/wp-content/uploads/2026/12/hai2027-ar.html">
<link rel="alternate" hreflang="en" href="https://iul.edu.lb/wp-content/uploads/2026/12/hai2027-en.html">
<link rel="alternate" hreflang="x-default" href="https://iul.edu.lb/wp-content/uploads/2026/12/hai2027-ar.html">
<link rel="icon" href="/conferences/hai2027/favicon.svg" type="image/svg+xml">
<style>@font-face{font-family:Serif;src:url(${A}ibm-plex-serif-latin-400-normal.woff2) format("woff2")}@font-face{font-family:Arabic;src:url("${A}ibm-plex-sans-arabic-arabic-600-normal.woff2") format("woff2")}@font-face{font-family:Arabic fallback;src:local("Arial")}</style>
</head><body><main id="main"><img src="${A}seal-1x.webp" srcset="${A}seal-2x.webp 2x" alt="IUL"></main>
<script type="module" src="${A}entry.js"></script><script type="module" src="${A}bar.js"></script></body></html>`;

const base64 = (text: string) => Buffer.from(text).toString('base64');

describe('toSingleFile', () => {
  const en = toSingleFile(BUILT, 'en', read);
  const $ = load(en);

  it('keeps the faces the language draws and the local fallbacks, as data: URIs', () => {
    const css = $('style').text();
    expect(css).toContain(`url(data:font/woff2;base64,${base64('serif')})`);
    expect(css).not.toContain('ibm-plex-sans-arabic');
    expect(css).toContain('local("Arial")');
    expect(toSingleFile(BUILT, 'ar', read)).not.toContain(base64('serif'));
  });

  it('carries the 2x seal and the icon as data: URIs', () => {
    expect($('img').attr('src')).toBe(`data:image/webp;base64,${base64('two')}`);
    expect($('img').attr('srcset')).toBeUndefined();
    expect($('link[rel="icon"]').attr('href')).toBe(`data:image/svg+xml;base64,${base64('<svg/>')}`);
  });

  it('inlines each imported chunk once, before the code that imported it', () => {
    expect($('script[src]')).toHaveLength(0);
    expect($('script').toArray().map((el) => $(el).text())).toEqual([
      ASSETS[`${A}schedule.js`],
      ASSETS[`${A}themes.js`],
      "document.body.dataset.bar='1';",
    ]);
  });

  it('writes a policy, right after the charset, that the guard accepts', () => {
    expect($('head > *').eq(1).attr('http-equiv')).toBe('content-security-policy');
    expect(checkHtml('hai2027-en.html', en, ALLOWED_HOSTS, 'single-file')).toEqual([]);
  });

  it('refuses a build that already has a CSP meta', () => {
    const withCsp = BUILT.replace('<title>', `<meta http-equiv="content-security-policy" content="default-src 'self'"><title>`);
    expect(() => toSingleFile(withCsp, 'en', read)).toThrow(/CSP meta/);
  });
});
