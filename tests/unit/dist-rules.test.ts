import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALLOWED_HOSTS } from '../../src/config/links';
import { checkHtml } from '../../scripts/lib/dist-rules';

const fixture = (name: string) =>
  readFileSync(new URL(`../fixtures/${name}.html`, import.meta.url), 'utf8');

const good = fixture('good');
const PAGE = 'en/dates/index.html';

const check = (html: string, file = PAGE) => checkHtml(file, html, ALLOWED_HOSTS);
const rulesOf = (html: string, file = PAGE) => [...new Set(check(html, file).map((v) => v.rule))];

/** The good page with one exact substring replaced; throws if the substring is missing, so a test can't pass vacuously. */
function edit(from: string, to: string): string {
  if (!good.includes(from)) throw new Error(`fixture has no ${from}`);
  return good.replace(from, to);
}
const inHead = (html: string) => edit('</head>', `${html}\n</head>`);
const inBody = (html: string) => edit('</main>', `${html}\n</main>`);

const CSP_META = /<meta http-equiv="content-security-policy"[^>]*>\n/;
const cspOf = (html: string) => /content-security-policy" content="([^"]*)"/.exec(html)?.[1] ?? '';
const withCsp = (policy: string) => edit(cspOf(good), policy);

const RULES = [
  'html-lang-dir',
  'title',
  'description',
  'canonical',
  'hreflang',
  'csp-meta',
  'csp-order',
  'inline-script',
  'inline-style',
  'style-attr',
  'event-attr',
  'insecure-url',
  'external-host',
  'external-rel',
  'noscript',
] as const;

describe('checkHtml fixtures', () => {
  it('accepts a page that keeps every guarantee', () => {
    expect(check(good)).toEqual([]);
  });

  it.each(RULES)('bad-%s.html fails that rule and no other', (rule) => {
    expect(rulesOf(fixture(`bad-${rule}`))).toEqual([rule]);
  });

  it('names the file in every violation', () => {
    const [violation] = check(fixture('bad-title'), 'en/x/index.html');
    expect(violation).toMatchObject({ file: 'en/x/index.html', rule: 'title' });
    expect(violation?.detail).not.toBe('');
  });
});

describe('metadata rules', () => {
  it('exempts 404.html from canonical and hreflang only', () => {
    const noAddress = edit(/<link rel="canonical"[^]*?x-default[^>]*>\n/.exec(good)?.[0] ?? '!', '');
    expect(rulesOf(noAddress, '404.html')).toEqual([]);
    expect(rulesOf(noAddress, PAGE)).toEqual(['canonical', 'hreflang']);
    expect(rulesOf(fixture('bad-title'), '404.html')).toEqual(['title']);
  });

  it('requires dir="rtl" on Arabic pages', () => {
    expect(rulesOf(edit('<html lang="en" dir="ltr">', '<html lang="ar" dir="ltr">'))).toContain(
      'html-lang-dir',
    );
    expect(rulesOf(edit('<html lang="en" dir="ltr">', '<html dir="ltr">'))).toContain('html-lang-dir');
  });

  it('rejects an empty title or description', () => {
    expect(rulesOf(edit('<title>Dates · HAI 2027</title>', '<title> </title>'))).toEqual(['title']);
    expect(rulesOf(edit('content="Key dates of HAI 2027."', 'content=""'))).toEqual(['description']);
  });

  it('requires the alternate for the page language to match the canonical URL', () => {
    const html = edit(
      'hreflang="en" href="https://iul.edu.lb/conferences/hai2027/en/dates/"',
      'hreflang="en" href="https://iul.edu.lb/conferences/hai2027/en/venue/"',
    );
    expect(rulesOf(html)).toEqual(['hreflang']);
  });

  it('rejects a duplicated hreflang', () => {
    expect(
      rulesOf(inHead('<link rel="alternate" hreflang="ar" href="https://iul.edu.lb/conferences/hai2027/">')),
    ).toEqual(['hreflang']);
  });
});

describe('csp-meta', () => {
  it.each([
    ['is missing', good.replace(CSP_META, '')],
    // inBody adds a copy at the end; replace then drops the first one, in the head.
    ['is only in the body, where browsers ignore it', inBody(CSP_META.exec(good)?.[0] ?? '!').replace(CSP_META, '')],
  ])('fails when the CSP meta %s', (_, html) => {
    expect(rulesOf(html)).toContain('csp-meta');
  });

  it('fails on a second CSP meta', () => {
    expect(rulesOf(inHead(CSP_META.exec(good)?.[0] ?? '!'))).toContain('csp-meta');
  });

  it.each([
    ['unsafe-inline', cspOf(good).replace("style-src 'self'", "style-src 'self' 'unsafe-inline'")],
    ['unsafe-eval', cspOf(good).replace("script-src 'self'", "script-src 'self' 'unsafe-eval'")],
    ['an extra source', cspOf(good).replace("img-src 'self' data:", "img-src 'self' data: blob:")],
    ['a weakened directive', cspOf(good).replace("object-src 'none'", "object-src 'self'")],
    ['an unexpected directive', `${cspOf(good)} worker-src 'self';`],
    ['a duplicated directive', `${cspOf(good)} img-src 'self';`],
    ['a hash outside script-src and style-src', cspOf(good).replace("font-src 'self'", "font-src 'self' 'sha256-yEkxDbVjmO38pTMa4jH21i1pa6XQigMD/te1dOVramc='")],
    ['an unknown script hash', cspOf(good).replace("script-src 'self'", "script-src 'self' 'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='")],
  ])('fails on %s', (_, policy) => {
    expect(rulesOf(withCsp(policy))).toEqual(['csp-meta']);
  });

  it('points an unknown script hash at the pinned Astro hashes', () => {
    const policy = cspOf(good).replace("script-src 'self'", "script-src 'self' 'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='");
    expect(check(withCsp(policy))[0]?.detail).toContain('ASTRO_CLIENT_DIRECTIVE_HASHES');
  });
});

describe('csp-order', () => {
  it('accepts an icon link before the CSP meta', () => {
    const icon = '<link rel="icon" href="/conferences/hai2027/favicon.svg">';
    const html = edit('<meta http-equiv="content-security-policy"', `${icon}
<meta http-equiv="content-security-policy"`);
    expect(check(html)).toEqual([]);
  });

  it.each([
    ['a touch icon', '<link rel="apple-touch-icon" href="/conferences/hai2027/apple-touch-icon.png">'],
    ['a manifest', '<link rel="manifest" href="/conferences/hai2027/manifest.webmanifest">'],
  ])('accepts %s before the CSP meta', (_, link) => {
    const html = edit('<meta http-equiv="content-security-policy"', `${link}
<meta http-equiv="content-security-policy"`);
    expect(check(html)).toEqual([]);
  });

  it('holds a manifest before the CSP meta to the allowlist', () => {
    const html = edit('<meta http-equiv="content-security-policy"', `<link rel="manifest" href="https://evil.example/m.json">
<meta http-equiv="content-security-policy"`);
    expect(rulesOf(html)).toEqual(['external-host']);
  });

  it.each([
    ['a script', '<script type="module" src="/conferences/hai2027/_astro/a.js"></script>'],
    ['a style', '<style>main{margin-block:0}</style>'],
    ['a base', '<base href="/conferences/hai2027/">'],
    ['an alternate stylesheet', '<link rel="alternate stylesheet" href="/conferences/hai2027/_astro/b.css">'],
    // A later meta CSP does not govern it: Chrome fetched it under font-src 'none' (ADR 0004).
    ['a same-origin font preload', '<link rel="preload" as="font" type="font/woff2" crossorigin href="/conferences/hai2027/_astro/f.woff2">'],
  ])('fails when %s precedes the CSP meta', (_, element) => {
    const html = edit('<meta http-equiv="content-security-policy"', `${element}\n<meta http-equiv="content-security-policy"`);
    expect(rulesOf(html)).toEqual(['csp-order']);
  });
});

describe('inline code', () => {
  it('fails on an unhashed inline module script', () => {
    expect(rulesOf(inBody('<script type="module">alert(1)</script>'))).toEqual(['inline-script']);
  });

  it('accepts scripts loaded from a file', () => {
    expect(check(inBody('<script type="module" src="/conferences/hai2027/_astro/x.js"></script>'))).toEqual([]);
  });

  it('fails on an unhashed style inside SVG', () => {
    expect(rulesOf(inBody('<svg><style>circle{fill:red}</style></svg>'))).toEqual(['inline-style']);
  });

  it('detects event handlers regardless of case', () => {
    expect(rulesOf(inBody('<img src="/x.png" alt="" ONERROR="alert(1)">'))).toEqual(['event-attr']);
  });

});

// Browsers parse <noscript> content as text or as markup depending on whether JavaScript is on,
// so the guard cannot see one page both ways. The site has no use for it, so it is banned.
describe('noscript', () => {
  it('fails on noscript in the head', () => {
    expect(rulesOf(inHead('<noscript><link rel="stylesheet" href="/x.css"></noscript>'))).toEqual(['noscript']);
  });

  it('fails when the only CSP meta hides inside noscript', () => {
    const meta = CSP_META.exec(good)?.[0] ?? '!';
    const rules = rulesOf(edit(meta, `<noscript>${meta}</noscript>\n`));
    expect(rules).toContain('noscript');
    expect(rules).toContain('csp-meta');
  });

  it('sees the link a JavaScript-enabled browser builds out of noscript text', () => {
    const rules = rulesOf(
      inBody('<noscript><p title="</noscript><a href=https://evil.example/>x</a>"></p></noscript>'),
    );
    expect(rules).toContain('noscript');
    expect(rules).toContain('external-host');
  });
});

describe('urls', () => {
  it.each([
    ['a protocol-relative URL', '<img src="//evil.example/x.png" alt="">'],
    ['a javascript: URL', '<a href="javascript:alert(1)">x</a>'],
    ['a smuggled host', '<a href="https://forms.cloud.microsoft@evil.example/" rel="noreferrer">x</a>'],
    ['an external srcset candidate', '<img src="/x.png" srcset="/x.png 1x, https://evil.example/x.png 2x" alt="">'],
    ['an external URL in meta content', '<meta property="og:image" content="https://evil.example/x.png">'],
    ['a mailto outside iul.edu.lb', '<a href="mailto:someone@evil.example">x</a>'],
    ['a tel outside Lebanon', '<a href="tel:+14155550123">x</a>'],
    ['a tel with a dialing extension', '<a href="tel:+9613729531;ext=1">x</a>'],
  ])('external-host fails on %s', (_, element) => {
    expect(rulesOf(inBody(element))).toEqual(['external-host']);
  });

  it.each([
    ['srcset', '<img src="/x.png" srcset="/x.png 1x, http://iul.edu.lb/x.png 2x" alt="">'],
    ['meta content', '<meta http-equiv="refresh" content="0; url=http://iul.edu.lb/">'],
    ['src', '<img src="HTTP://iul.edu.lb/x.png" alt="">'],
  ])('insecure-url fails on http: in %s', (_, element) => {
    expect(rulesOf(inBody(element))).toEqual(['insecure-url']);
  });

  // Browsers read the refresh target as: delay, `;` or `,`, optional `url=`, optional quotes.
  it.each([
    ['a protocol-relative target', '0; url=//evil.example/'],
    ['a backslash target', String.raw`0; url=\\evil.example`],
    ['a quoted target', "0; url='https://evil.example/'"],
    ['a comma separator', '0,url=https://evil.example/'],
    ['a bare target', '0; https://evil.example/'],
  ])('external-host fails on a meta refresh with %s', (_, content) => {
    expect(rulesOf(inHead(`<meta http-equiv="refresh" content="${content}">`))).toEqual(['external-host']);
  });

  // Browsers strip leading C0 control characters (U+0000 to U+001F) before parsing a URL, so a
  // control character in front of `//host` still leaves the site.
  const CONTROL_PREFIXES = [
    ['an escaped U+0001', '&#1;'],
    ['a literal U+001F', '\u001F'],
  ];

  it.each(CONTROL_PREFIXES)('external-host and external-rel fail on a link prefixed with %s', (_, prefix) => {
    expect(rulesOf(inBody(`<a href="${prefix}//evil.example/x">x</a>`))).toEqual(['external-host', 'external-rel']);
  });

  it.each(CONTROL_PREFIXES)('external-host fails on a meta refresh prefixed with %s', (_, prefix) => {
    expect(rulesOf(inHead(`<meta http-equiv="refresh" content="0; url=${prefix}//evil.example/">`))).toEqual([
      'external-host',
    ]);
  });

  it('accepts a relative meta refresh', () => {
    expect(check(inHead('<meta http-equiv="refresh" content="0; url=ar/">'))).toEqual([]);
  });

  it.each([
    ['rel without noreferrer', '<a href="https://iul.edu.lb/" rel="noopener">IUL</a>'],
    ['any target', '<a href="https://iul.edu.lb/" rel="noreferrer" target="_self">IUL</a>'],
  ])('external-rel fails on %s', (_, element) => {
    expect(rulesOf(inBody(element))).toEqual(['external-rel']);
  });

  it('accepts noreferrer among other rel tokens', () => {
    expect(check(inBody('<a href="https://iul.edu.lb/" rel="external noreferrer">IUL</a>'))).toEqual([]);
  });
});

describe('root redirect page', () => {
  const root = fixture('root-redirect');
  const ROOT = 'index.html';

  it('passes without hreflang alternates', () => {
    expect(check(root, ROOT)).toEqual([]);
  });

  it('is exempt from hreflang only: the same page elsewhere still needs them', () => {
    expect(rulesOf(root, PAGE)).toEqual(['hreflang']);
  });

  it('still needs the CSP meta', () => {
    expect(rulesOf(root.replace(CSP_META, ''), ROOT)).toEqual(['csp-meta']);
  });

  it('still needs a canonical link', () => {
    expect(rulesOf(root.replace(/<link rel="canonical"[^>]*>\n/, ''), ROOT)).toEqual(['canonical']);
  });

  it('accepts the refresh before the CSP meta, where Astro places its own meta', () => {
    const refresh = /<meta http-equiv="refresh"[^>]*>\n/.exec(root)?.[0] ?? '!';
    const refreshFirst = root.replace(refresh, '').replace('<meta http-equiv="content-security', `${refresh}<meta http-equiv="content-security`);
    expect(check(refreshFirst, ROOT)).toEqual([]);
  });

  it('does not exempt a nested index.html', () => {
    expect(rulesOf(root, 'en/index.html')).toEqual(['hreflang']);
  });
});
