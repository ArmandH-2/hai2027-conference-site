// The single-file profile of the built-site guard (ADR 0006, PRD D10): the fallback file loads nothing at all.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALLOWED_HOSTS } from '../../src/config/links';
import { checkHtml } from '../../scripts/lib/dist-rules';

const FILE = 'hai2027-en.html';
const FOLDER = 'https://iul.edu.lb/wp-content/uploads/2026/12/';
const hash = (text: string) => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;

const STYLE = '@font-face{font-family:x;src:url(data:font/woff2;base64,d09GMg==) format("woff2")}main{margin-block:0}';
const SCRIPT = "document.documentElement.dataset.js='1';";
const BODY = `<a href="#main">Skip to content</a>
<a href="hai2027-ar.html" lang="ar">العربية</a>
<main id="main">
<h1>HAI 2027</h1>
<img src="data:image/webp;base64,UklGRg==" alt="">
<a href="#dates">Key dates</a>
<a href="hai2027-ar.html#dates" lang="ar">التواريخ</a>
<section id="dates"><h2>Key dates</h2></section>
<a href="https://forms.cloud.microsoft/r/qVSQvsQJGm" rel="noreferrer">Submit an abstract</a>
<a href="mailto:conferences@iul.edu.lb">conferences@iul.edu.lb</a>
</main>`;

/** A file that keeps every single-file guarantee; each part can be swapped, and the policy follows its hashes. */
function single({ style = STYLE, script = SCRIPT, body = BODY, policy = '' } = {}): string {
  const csp =
    policy ||
    `default-src 'none'; script-src ${hash(script)}; style-src ${hash(style)}; img-src data:; font-src data:; ` +
      "connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests";
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta http-equiv="content-security-policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>HAI 2027</title>
<meta name="description" content="Call for papers of HAI 2027.">
<link rel="canonical" href="${FOLDER}hai2027-en.html">
<link rel="alternate" hreflang="ar" href="${FOLDER}hai2027-ar.html">
<link rel="alternate" hreflang="en" href="${FOLDER}hai2027-en.html">
<link rel="alternate" hreflang="x-default" href="${FOLDER}hai2027-ar.html">
<link rel="icon" href="data:image/svg+xml;base64,PHN2Zy8+" type="image/svg+xml">
<style>${style}</style>
</head>
<body>
${body}
<script type="module">${script}</script>
</body>
</html>`;
}

const check = (html: string) => checkHtml(FILE, html, ALLOWED_HOSTS, 'single-file');
const rulesOf = (html: string) => [...new Set(check(html).map((v) => v.rule))];
const withBody = (extra: string) => single({ body: `${BODY}\n${extra}` });

describe('single-file profile', () => {
  it('accepts a file that loads nothing', () => {
    expect(check(single())).toEqual([]);
  });

  it('rejects a page of the site, which loads its stylesheet and scripts', () => {
    const page = readFileSync(new URL('../fixtures/good.html', import.meta.url), 'utf8');
    expect(rulesOf(page)).toEqual(expect.arrayContaining(['csp-meta', 'single-file-url']));
  });

  it.each([
    ["'self' in script-src", (p: string) => p.replace('script-src ', "script-src 'self' ")],
    ["'self' in font-src", (p: string) => p.replace('font-src data:', "font-src 'self' data:")],
    ["default-src 'self'", (p: string) => p.replace("default-src 'none'", "default-src 'self'")],
    ["base-uri 'self'", (p: string) => p.replace("base-uri 'none'", "base-uri 'self'")],
    ["Astro's client directive hash", (p: string) => p.replace('script-src ', "script-src 'sha256-xIb/Pa7FUshAu4ihwjchYcQpyCI8eS8kt40GpOAYCz8=' ")],
  ])('csp-meta fails on %s', (_, weaken) => {
    const policy = weaken(/content-security-policy" content="([^"]*)"/.exec(single())?.[1] ?? '!');
    expect(rulesOf(single({ policy }))).toEqual(['csp-meta']);
  });

  it.each([
    ['an asset path', '<img src="/conferences/hai2027/_astro/seal.webp" alt="">'],
    ['a srcset candidate', '<img src="data:image/webp;base64,UklGRg==" srcset="seal-2x.webp 2x" alt="">'],
    ['a module script', '<script type="module" src="schedule.js"></script>'],
    ['a stylesheet', '<link rel="stylesheet" href="site.css">'],
    ['a link to a page of the site', '<a href="/conferences/hai2027/en/venue/">Venue</a>'],
    ['the other file as an image', '<img src="hai2027-ar.html" alt="">'],
  ])('single-file-url fails on %s', (_, element) => {
    expect(rulesOf(withBody(element))).toEqual(['single-file-url']);
  });

  it.each([
    ['a data: link', '<a href="data:image/png;base64,iVBORw==">x</a>'],
    ['a data: HTML image', '<img src="data:text/html;base64,PGgxPg==" alt="">'],
    ['a data: frame', '<iframe src="data:image/png;base64,iVBORw=="></iframe>'],
  ])('external-host fails on %s', (_, element) => {
    expect(rulesOf(withBody(element))).toEqual(['external-host']);
  });

  it.each([
    ['a font from the server', STYLE.replace('data:font/woff2;base64,d09GMg==', '/conferences/hai2027/_astro/x.woff2')],
    ['an @import', `@import url(data:font/woff2;base64,d09GMg==);${STYLE}`],
  ])('single-file-url fails on a stylesheet with %s', (_, style) => {
    expect(rulesOf(single({ style }))).toEqual(['single-file-url']);
  });

  it.each([
    ['a static import', `import"./chunk.js";${SCRIPT}`],
    ['a named import', `import{a as b}from"./chunk.js";${SCRIPT}`],
    ['a dynamic import', `import("./chunk.js");${SCRIPT}`],
  ])('single-file-url fails on a script with %s', (_, script) => {
    expect(rulesOf(single({ script }))).toEqual(['single-file-url']);
  });

  it('accepts import.meta and words that contain "import"', () => {
    expect(check(single({ script: `const important=import.meta.url;${SCRIPT}` }))).toEqual([]);
  });

  it('fails on an id used twice', () => {
    expect(rulesOf(withBody('<p id="dates">again</p>'))).toEqual(['duplicate-id']);
  });

  it('fails on an in-file link to no id', () => {
    expect(rulesOf(withBody('<a href="#venue">Venue</a>'))).toEqual(['fragment']);
  });

  it('leaves the site profile unchanged', () => {
    const page = readFileSync(new URL('../fixtures/good.html', import.meta.url), 'utf8');
    expect(checkHtml('en/dates/index.html', page, ALLOWED_HOSTS)).toEqual([]);
  });
});
