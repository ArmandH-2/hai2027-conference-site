// Checks one built HTML page against the site's security and metadata guarantees
// (threat model T1, T4, T5). Pure: HTML string in, violations out. scripts/check-dist.ts runs it
// on every page after `astro build`; scripts/build-single.ts runs it with the single-file profile.
import { createHash } from 'node:crypto';
import { load, type CheerioAPI } from 'cheerio';
import astroConfig from '../../astro.config.mjs';
import { SIBLING_FILE_LINK } from '../../src/config/single-file.ts';
import { isAllowedUrl } from '../../src/lib/url.ts';

/**
 * `site`: a page of the site under /conferences/hai2027/. `single-file`: the self-contained fallback file
 * (ADR 0006, PRD D10), which must load nothing at all, since everything it could load would come from WordPress.
 */
export type Profile = 'site' | 'single-file';

export type Violation = { file: string; rule: string; detail: string };

type Report = (rule: string, detail: string) => void;
type Csp = Map<string, string[]>;
/** The parts of a parsed element the rules read. */
type Tag = { readonly tagName: string; readonly attribs: Record<string, string> };

const HASH_SOURCE = /^'sha256-[A-Za-z0-9+/]+={0,2}'$/;
const UNSAFE_SOURCES = new Set(["'unsafe-inline'", "'unsafe-eval'"]);

/** The policy every page must carry: for the site, verbatim from the plan's global constraints. */
const REQUIRED_CSP: Record<Profile, Csp> = {
  site: parseCsp(
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests",
  ).policy,
  // The fallback is served from WordPress, where 'self' would trust every upload on iul.edu.lb. It trusts no origin:
  // only its own hashed script and style, and images and fonts it carries as data: URIs.
  'single-file': parseCsp(
    "default-src 'none'; script-src; style-src; img-src data:; font-src data:; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests",
  ).policy,
};

/** Only these directives may carry hashes. */
const HASHABLE = new Set(['script-src', 'style-src']);

/**
 * sha256 of the five client:* directive snippets (idle, load, media, only, visible) that Astro
 * adds to script-src on every page. Source: getDefaultClientDirectives() in @astrojs/runtime 0.1.2,
 * shipped with astro 7.4.13. That module is internal to Astro, so the hashes are pinned here; an
 * Astro upgrade that changes the snippets fails csp-meta until they are re-verified and updated.
 */
const ASTRO_CLIENT_DIRECTIVE_HASHES = new Set([
  "'sha256-xIb/Pa7FUshAu4ihwjchYcQpyCI8eS8kt40GpOAYCz8='",
  "'sha256-1BvDVWLr3QCC20uHhUDi27eDFVJpk1uMQJGIWKUks2I='",
  "'sha256-kmZE/W8I1iuTnl1b3yqzv9/DQZenPngd3NjSKMQl7y0='",
  "'sha256-Y8t0ntteBwH+PqGKUyjWW3CAk+BNJKSoQc0xZ68FjhM='",
  "'sha256-0O7iB6zr9x0r6X6eWYITC9V5q+yWCGAoFvcysBGbY9Q='",
]);

if (!astroConfig.site) throw new Error('dist-rules: astro.config.mjs must set site');
/** Where the site is deployed: astro.config `site` + `base`, the one place both are set. */
const SITE_BASE = new URL(astroConfig.base ?? '/', astroConfig.site);
/** Any origin other than the site's; see resolve(). `.invalid` never resolves (RFC 2606). */
const OTHER_ORIGIN = new URL('https://other.invalid/');

/** The redirect page at the site root, relative to dist/. */
const ROOT_PAGE = 'index.html';

const DIR_OF_LANG: Record<string, string> = { ar: 'rtl', en: 'ltr', fr: 'ltr' };

/** Attributes holding one URL, a srcset list, or free text that may contain URLs (`content`). */
const SINGLE_URL_ATTRS = ['href', 'src', 'action', 'formaction', 'poster', 'xlink:href'];
const SRCSET_ATTRS = ['srcset', 'imagesrcset'];
const URL_IN_TEXT = /[a-z][a-z\d+.-]*:\/\/[^\s"'<>]+/gi;
const REFRESH_CONTENT = /^\s*[\d.]*\s*[;,]?\s*(?:url\s*=\s*)?(.*)$/is;

/**
 * Links that may sit before the CSP meta (Astro writes the meta last in <head>).
 * canonical and alternate load nothing. icon loads a same-origin favicon: the browser fetches it
 * after parsing the head, and the meta policy still governs it (checked in Chrome: img-src 'none' blocks it).
 * apple-touch-icon and manifest name same-origin files that no browser fetches while parsing: the touch icon only
 * when a visitor adds the site to a home screen, the manifest only when the browser looks for one (manifest-src,
 * through default-src 'self'). Neither runs code; external-host still holds both URLs to the site.
 * preload stays out on purpose: Chrome fetches a font preload placed before the meta even under
 * font-src 'none' (ADR 0004, 2026-11-27 amendment).
 */
const LINK_RELS_BEFORE_CSP = new Set(['canonical', 'alternate', 'icon', 'apple-touch-icon', 'manifest']);

/** The only data: URIs the single file may hold in markup: base64 images, on an <img> or the tab icon. */
const INLINE_IMAGE = /^data:image\/(?:png|jpeg|webp|svg\+xml|x-icon);base64,[A-Za-z0-9+/]+={0,2}$/;
/** The only url() values its stylesheet may hold. */
const INLINE_CSS_URL = /^\s*["']?data:(?:font\/woff2|image\/(?:png|jpeg|webp|svg\+xml));base64,/;
/** A static or dynamic module import, which would fetch a chunk from the server. */
const MODULE_IMPORT = /(?:^|[^\w$.])import(?:\s*[{("'`*]|\s+[\w$])/;

export function checkHtml(
  file: string,
  html: string,
  allowed: readonly string[],
  profile: Profile = 'site',
): Violation[] {
  // Parse as a JavaScript-enabled browser does. <noscript> is banned outright (rule noscript):
  // its content parses differently with JavaScript off, so it could hide markup from this check.
  const $ = load(html);
  const violations: Violation[] = [];
  const report: Report = (rule, detail) => violations.push({ file, rule, detail });

  checkLangDir($, report);
  checkTitleAndDescription($, report);
  // The 404 page has no address of its own, so it has neither canonical nor alternates.
  // The root page only redirects to the Arabic home: it keeps its canonical but has no language set.
  if (!/(^|[\\/])404\.html$/.test(file)) checkCanonicalAndHreflang($, report, file !== ROOT_PAGE);
  const csp = checkCspMeta($, report, profile);
  checkCspOrder($, report);
  checkInlineCode($, csp ?? new Map(), report);
  checkAttributes($, report);
  checkUrls($, allowed, report, profile);
  if (profile === 'single-file') checkSelfContained($, report);
  return violations;
}

function checkLangDir($: CheerioAPI, report: Report): void {
  const lang = pageLang($);
  const dir = $('html').attr('dir')?.trim().toLowerCase() ?? '';
  const expected = DIR_OF_LANG[lang];
  if (!expected) report('html-lang-dir', `<html lang="${lang}"> is not one of ar, en, fr`);
  else if (dir !== expected) report('html-lang-dir', `<html lang="${lang}"> needs dir="${expected}", has "${dir}"`);
}

function checkTitleAndDescription($: CheerioAPI, report: Report): void {
  const titles = $('head title');
  if (titles.length !== 1 || titles.text().trim() === '') {
    report('title', `needs one non-empty <title> in <head>, found ${titles.length}`);
  }
  const descriptions = $('head meta[name="description"]');
  if (descriptions.length !== 1 || (descriptions.attr('content') ?? '').trim() === '') {
    report('description', `needs one non-empty meta description in <head>, found ${descriptions.length}`);
  }
}

function checkCanonicalAndHreflang($: CheerioAPI, report: Report, expectAlternates: boolean): void {
  const canonicals = headLinks($, 'canonical');
  const canonical = canonicals.length === 1 ? canonicals[0]?.attribs['href'] : undefined;
  const target = canonical === undefined ? null : resolve(canonical);
  if (!target || target.relative || target.url.protocol !== 'https:') {
    report('canonical', `needs one canonical link with an absolute https URL, found ${canonicals.length}`);
  }
  if (!expectAlternates) return;

  const alternates = new Map<string, string>();
  for (const link of headLinks($, 'alternate')) {
    const hreflang = link.attribs['hreflang']?.trim().toLowerCase();
    if (!hreflang) continue;
    if (alternates.has(hreflang)) report('hreflang', `hreflang="${hreflang}" appears twice`);
    alternates.set(hreflang, link.attribs['href'] ?? '');
  }
  const lang = pageLang($);
  for (const required of [lang, 'x-default']) {
    if (required && !alternates.has(required)) report('hreflang', `missing hreflang="${required}"`);
  }
  // The page's own language must point back at itself, or search engines ignore the set.
  const self = alternates.get(lang);
  if (canonical !== undefined && self !== undefined && self !== canonical) {
    report('hreflang', `hreflang="${lang}" points to ${self}, not the canonical ${canonical}`);
  }
}

/** Validates the CSP meta and returns its policy, or null when there is none. */
function checkCspMeta($: CheerioAPI, report: Report, profile: Profile): Csp | null {
  const metas = $('head meta').toArray().filter(isCspMeta);
  const meta = metas[0];
  if (!meta) {
    report('csp-meta', 'no CSP meta in <head> (browsers ignore one anywhere else)');
    return null;
  }
  if (metas.length > 1) report('csp-meta', `${metas.length} CSP metas; expected exactly one`);

  const { policy, duplicates } = parseCsp(meta.attribs['content'] ?? '');
  for (const name of duplicates) report('csp-meta', `${name} appears twice; browsers ignore the second`);
  const requiredCsp = REQUIRED_CSP[profile];
  for (const name of requiredCsp.keys()) {
    if (!policy.has(name)) report('csp-meta', `missing directive ${name}`);
  }

  const inlineScriptHashes = new Set(
    $('script:not([src])')
      .toArray()
      .map((script) => hashOf($(script).text())),
  );
  for (const [name, sources] of policy) {
    const required = requiredCsp.get(name);
    if (!required) {
      report('csp-meta', `unexpected directive: ${[name, ...sources].join(' ')}`);
      continue;
    }
    for (const missing of required.filter((s) => !sources.includes(s))) {
      report('csp-meta', `${name} lacks ${missing}`);
    }
    for (const source of sources.filter((s) => !required.includes(s))) {
      if (UNSAFE_SOURCES.has(source)) report('csp-meta', `${name} allows ${source}, which defeats the policy`);
      else if (!HASH_SOURCE.test(source)) report('csp-meta', `${name} has unexpected source ${source}`);
      else if (!HASHABLE.has(name)) report('csp-meta', `${name} may not carry hashes: ${source}`);
      else if (
        name === 'script-src' &&
        !(profile === 'site' && ASTRO_CLIENT_DIRECTIVE_HASHES.has(source)) &&
        !inlineScriptHashes.has(source)
      ) {
        report(
          'csp-meta',
          `script-src allows ${source}, which matches no inline script on the page. After an Astro upgrade, ` +
            're-verify ASTRO_CLIENT_DIRECTIVE_HASHES in scripts/lib/dist-rules.ts against ' +
            "getDefaultClientDirectives() in Astro's @astrojs/runtime package, where they were derived",
        );
      }
    }
  }
  return policy;
}

/**
 * A meta CSP only governs what the parser meets after it. A meta refresh is not listed: CSP has no
 * directive for navigation by refresh, and Astro writes its CSP meta last in <head>, so the root
 * redirect page's refresh always precedes it. The refresh target is checked by external-host.
 */
function checkCspOrder($: CheerioAPI, report: Report): void {
  const head = $('head *').toArray();
  const cspIndex = head.findIndex(isCspMeta);
  for (const el of head.slice(0, Math.max(cspIndex, 0))) {
    if (mustFollowCsp(el)) {
      report('csp-order', `<${el.tagName}> comes before the CSP meta, so the policy does not cover it`);
    }
  }
}

function mustFollowCsp(el: Tag): boolean {
  switch (el.tagName) {
    case 'script':
    case 'style':
    case 'base':
      return true;
    case 'link': {
      const rels = relTokens(el);
      return rels.length === 0 || rels.some((rel) => !LINK_RELS_BEFORE_CSP.has(rel));
    }
    default:
      return false;
  }
}

function checkInlineCode($: CheerioAPI, policy: Csp, report: Report): void {
  const scriptHashes = policy.get('script-src') ?? [];
  for (const script of $('script:not([src])').toArray()) {
    // JSON-LD is data the browser never executes, so script-src does not apply to it.
    if (script.attribs['type']?.trim().toLowerCase() === 'application/ld+json') continue;
    const text = $(script).text();
    if (!scriptHashes.includes(hashOf(text))) {
      report('inline-script', `inline <script> not hashed in script-src: ${excerpt(text)}`);
    }
  }
  const styleHashes = policy.get('style-src') ?? [];
  for (const style of $('style').toArray()) {
    const text = $(style).text();
    if (!styleHashes.includes(hashOf(text))) {
      report('inline-style', `inline <style> not hashed in style-src: ${excerpt(text)}`);
    }
  }
}

function checkAttributes($: CheerioAPI, report: Report): void {
  for (const el of allElements($)) {
    if (el.tagName === 'noscript') {
      report('noscript', '<noscript> parses differently with JavaScript off; link to #site-map instead');
    }
    for (const [name, value] of Object.entries(el.attribs)) {
      if (name === 'style') report('style-attr', `<${el.tagName} style="${value}">`);
      else if (name.startsWith('on')) report('event-attr', `<${el.tagName} ${name}="${value}">`);
    }
  }
}

function checkUrls($: CheerioAPI, allowed: readonly string[], report: Report, profile: Profile): void {
  for (const el of allElements($)) {
    for (const candidate of urlCandidates(el)) {
      const resolved = resolve(candidate);
      if (resolved?.relative) {
        // On the site it stays on the site. The single file has no site around it: a relative URL is either a
        // place in the file, a link to the other language's file, or a request to the WordPress server.
        if (profile === 'single-file' && !isInFileLink(el, candidate)) {
          report('single-file-url', `<${el.tagName}> would load ${JSON.stringify(candidate)} from the server`);
        }
        continue;
      }
      if (profile === 'single-file' && isInlineImage(el, candidate)) continue;
      const url = resolved?.url;
      // JSON.stringify shows control characters a browser would strip, which a plain print hides.
      if (url?.protocol === 'http:') report('insecure-url', `<${el.tagName}> uses ${JSON.stringify(candidate)}`);
      else if (!url || !isAllowedUrl(url.href, allowed)) {
        report('external-host', `<${el.tagName}> points off the allowlist: ${JSON.stringify(candidate)}`);
      }
    }
    if ((el.tagName === 'a' || el.tagName === 'area') && isExternalLink(el)) {
      const problems = [
        ...(relTokens(el).includes('noreferrer') ? [] : ['rel lacks noreferrer']),
        ...(el.attribs['target'] === undefined ? [] : [`has target="${el.attribs['target']}"`]),
      ];
      if (problems.length > 0) {
        report('external-rel', `<${el.tagName} href="${el.attribs['href']}"> ${problems.join(', ')}`);
      }
    }
  }
}

function isInFileLink(el: Tag, candidate: string): boolean {
  return /^#[\w-]+$/.test(candidate) || (el.tagName === 'a' && SIBLING_FILE_LINK.test(candidate));
}

function isInlineImage(el: Tag, candidate: string): boolean {
  const isImage = el.tagName === 'img' || (el.tagName === 'link' && relTokens(el).includes('icon'));
  return isImage && INLINE_IMAGE.test(candidate);
}

/**
 * The single file must stand alone: every id once, every in-file link landing on one, a stylesheet whose url()s are
 * all data: URIs, and scripts that import nothing.
 */
function checkSelfContained($: CheerioAPI, report: Report): void {
  const ids = new Set<string>();
  for (const el of allElements($)) {
    const id = el.attribs['id'];
    if (id === undefined) continue;
    if (ids.has(id)) report('duplicate-id', `id="${id}" appears more than once`);
    ids.add(id);
  }
  for (const el of allElements($)) {
    const href = el.attribs['href'] ?? '';
    if (href.startsWith('#') && !ids.has(fragmentId(href))) report('fragment', `${href} matches no id in the file`);
  }
  for (const style of $('style').toArray()) {
    const css = $(style).text();
    if (/@import\b/i.test(css)) report('single-file-url', 'the stylesheet has an @import');
    for (const [, value = ''] of css.matchAll(/url\(([^)]*)\)/gi)) {
      if (!INLINE_CSS_URL.test(value)) report('single-file-url', `the stylesheet loads url(${excerpt(value)})`);
    }
  }
  for (const script of $('script:not([src])').toArray()) {
    if (script.attribs['type']?.trim().toLowerCase() === 'application/ld+json') continue;
    const code = $(script).text();
    if (MODULE_IMPORT.test(code)) report('single-file-url', `inline <script> imports a module: ${excerpt(code)}`);
  }
}

/** The id a `#fragment` link targets, percent-decoded as the browser does. */
function fragmentId(href: string): string {
  try {
    return decodeURIComponent(href.slice(1));
  } catch {
    return href.slice(1);
  }
}

function urlCandidates(el: Tag): string[] {
  const candidates: string[] = [];
  for (const [name, value] of Object.entries(el.attribs)) {
    if (SINGLE_URL_ATTRS.includes(name)) candidates.push(value);
    else if (SRCSET_ATTRS.includes(name)) {
      candidates.push(...value.split(',').map((entry) => entry.trim().split(/\s+/)[0] ?? ''));
    } else if (name === 'content') {
      if (isRefreshMeta(el)) candidates.push(refreshTarget(value));
      candidates.push(...(value.match(URL_IN_TEXT) ?? []));
    }
  }
  return [...new Set(candidates)].filter((c) => c.trim() !== '');
}

/**
 * The URL a meta refresh navigates to, read as browsers do (HTML "shared declarative refresh
 * steps"): a delay, an optional `;` or `,`, an optional `url=`, then the URL, optionally quoted.
 */
function refreshTarget(content: string): string {
  const rest = REFRESH_CONTENT.exec(content)?.[1] ?? '';
  const quote = rest[0];
  if (quote !== "'" && quote !== '"') return rest;
  const end = rest.indexOf(quote, 1);
  return rest.slice(1, end === -1 ? undefined : end);
}

/** A link to another site on the web; one no browser could parse counts too (deny by default). */
function isExternalLink(el: Tag): boolean {
  const resolved = resolve(el.attribs['href'] ?? '');
  if (!resolved) return true;
  const { url, relative } = resolved;
  return !relative && (url.protocol === 'https:' || url.protocol === 'http:');
}

/**
 * Parses a URL as a browser on one of the site's pages does, or returns null when a browser could
 * not parse it either. The WHATWG parser strips leading and trailing control characters and
 * spaces, drops tabs and newlines, and reads `//host` and `\\host` as another host, so no prefix
 * can make an external URL look relative.
 *
 * `relative` is true when the URL takes its origin from the page: resolved against a base on
 * another origin, it lands on that origin instead. Such a URL stays on the site. A URL that names
 * its own scheme or host is external even when it names iul.edu.lb, which is the university's site.
 */
function resolve(raw: string): { url: URL; relative: boolean } | null {
  try {
    const url = new URL(raw, SITE_BASE);
    return { url, relative: new URL(raw, OTHER_ORIGIN).origin !== url.origin };
  } catch {
    return null;
  }
}

/** Every element in the document, <html> included. */
function allElements($: CheerioAPI): Tag[] {
  return $.root().find('*').toArray();
}

function pageLang($: CheerioAPI): string {
  return $('html').attr('lang')?.trim().toLowerCase() ?? '';
}

function isCspMeta(el: Tag): boolean {
  return isHttpEquiv(el, 'content-security-policy');
}

function isRefreshMeta(el: Tag): boolean {
  return isHttpEquiv(el, 'refresh');
}

function isHttpEquiv(el: Tag, name: string): boolean {
  return el.tagName === 'meta' && el.attribs['http-equiv']?.trim().toLowerCase() === name;
}

function headLinks($: CheerioAPI, rel: string): Tag[] {
  return $('head link')
    .toArray()
    .filter((link) => relTokens(link).includes(rel));
}

function relTokens(el: Tag): string[] {
  return (el.attribs['rel'] ?? '').toLowerCase().split(/\s+/).filter(Boolean);
}

/** The CSP source for a piece of inline code: sha256 of its exact UTF-8 text, as browsers hash it. */
function hashOf(text: string): string {
  return `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;
}

function excerpt(text: string): string {
  const flat = text.trim().replace(/\s+/g, ' ');
  return flat.length > 60 ? `${flat.slice(0, 60)}…` : flat;
}

/** Splits a policy into directives; keywords are case-insensitive, hashes are not. */
function parseCsp(policy: string): { policy: Csp; duplicates: string[] } {
  const parsed: Csp = new Map();
  const duplicates: string[] = [];
  for (const directive of policy.split(';')) {
    const [rawName, ...sources] = directive.trim().split(/\s+/);
    if (!rawName) continue;
    const name = rawName.toLowerCase();
    if (parsed.has(name)) duplicates.push(name);
    else parsed.set(name, sources.map((s) => (HASH_SOURCE.test(s) ? s : s.toLowerCase())));
  }
  return { policy: parsed, duplicates };
}
