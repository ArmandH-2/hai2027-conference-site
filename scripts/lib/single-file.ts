// Turns an Astro-built page into the self-contained fallback file (ADR 0006, PRD D10): the icon, images, fonts and
// scripts move into the file as data: URIs and inline code, then the file gets its own CSP, hashed over the final
// code. Pure apart from the asset reader it is given; scripts/build-single.ts does the file system work.
import { createHash } from 'node:crypto';
import { load, type CheerioAPI } from 'cheerio';
import type { SiteLocale } from '../../src/lib/routes.ts';

/** Reads a built asset by its URL path (`/conferences/hai2027/_astro/x.js`); throws if it is not in the build. */
export type ReadAsset = (urlPath: string) => Buffer;

/**
 * Faces a language's file leaves out, as the site's fonts test expects of its pages: an Arabic page never draws
 * IBM Plex Serif, and an English one draws no Arabic UI face (the call's Arabic verse needs Noto Naskh Arabic).
 * Inlined fonts ship whether a page draws them or not, so the file carries only its own.
 */
const UNUSED_FONT: Record<SiteLocale, RegExp> = {
  ar: /\/ibm-plex-serif-[^/)]*\.woff2/,
  en: /\/ibm-plex-sans-arabic-[^/)]*\.woff2/,
};

const MIME: Record<string, string> = {
  svg: 'image/svg+xml',
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  woff2: 'font/woff2',
};

/** The single file's policy: no origin, not even its own, only the hashes of the code it carries. */
function policy(scriptHashes: string[], styleHashes: string[]): string {
  return [
    "default-src 'none'",
    `script-src ${scriptHashes.join(' ')}`,
    `style-src ${styleHashes.join(' ')}`,
    'img-src data:',
    'font-src data:',
    "connect-src 'none'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}

export function toSingleFile(html: string, locale: SiteLocale, read: ReadAsset): string {
  const $ = load(html);
  if ($('meta[http-equiv="content-security-policy" i]').length > 0) {
    throw new Error('single-file: the build already has a CSP meta; astro.config.mjs must turn it off in this build');
  }
  inlineImages($, read);
  inlineStyles($, locale, read);
  inlineScripts($, read);
  addPolicy($);
  return $.html();
}

function dataUri(urlPath: string, read: ReadAsset): string {
  const mime = MIME[urlPath.split('.').pop() ?? ''];
  if (!mime) throw new Error(`single-file: no data: type for ${urlPath}`);
  return `data:${mime};base64,${read(urlPath).toString('base64')}`;
}

/** The tab icon and every image. An image with a srcset keeps one candidate, its 2x one, sharp on most screens. */
function inlineImages($: CheerioAPI, read: ReadAsset): void {
  for (const icon of $('link[rel~="icon"]').toArray()) {
    $(icon).attr('href', dataUri($(icon).attr('href') ?? '', read));
  }
  for (const img of $('img').toArray()) {
    const candidates = ($(img).attr('srcset') ?? '').split(',').map((entry) => entry.trim().split(/\s+/));
    const src = candidates.find(([, density]) => density === '2x')?.[0] ?? $(img).attr('src') ?? '';
    $(img).attr('src', dataUri(src, read)).removeAttr('srcset');
  }
}

/** Drops the faces the language does not draw, then carries the rest as data: URIs. */
function inlineStyles($: CheerioAPI, locale: SiteLocale, read: ReadAsset): void {
  if ($('link[rel~="stylesheet"]').length > 0) {
    throw new Error('single-file: a stylesheet is still linked; astro.config.mjs must inline stylesheets in this build');
  }
  for (const style of $('style').toArray()) {
    const css = $(style)
      .text()
      .replace(/@font-face\s*\{[^}]*\}/g, (face) => (UNUSED_FONT[locale].test(face) ? '' : face))
      .replace(/url\(\s*["']?(\/[^"')]+)["']?\s*\)/g, (_, path: string) => `url(${dataUri(path, read)})`);
    $(style).text(css);
  }
}

/**
 * Each module script becomes inline module scripts: first the chunks it imports for their side effects, in order,
 * then its own code. Separate module scripts run in document order, as the imports did. Any other kind of import
 * is left for the guard to reject (rule single-file-url): it could only be satisfied by a request to the server.
 */
function inlineScripts($: CheerioAPI, read: ReadAsset): void {
  const done = new Set<string>();
  const expand = (urlPath: string): string[] => {
    if (done.has(urlPath)) return [];
    done.add(urlPath);
    let code = read(urlPath).toString('utf8');
    const chunks: string[] = [];
    for (let match; (match = /^import\s*["'](\.\/[^"']+)["'];?/.exec(code)); code = code.slice(match[0].length)) {
      chunks.push(...expand(new URL(match[1] ?? '', `https://build.invalid${urlPath}`).pathname));
    }
    return code.trim() === '' ? chunks : [...chunks, code];
  };
  for (const script of $('script[src]').toArray()) {
    if ($(script).attr('type') !== 'module') throw new Error('single-file: only module scripts can be inlined');
    // Set as text, so the code is never parsed as markup.
    const inline = expand($(script).attr('src') ?? '').map((code) => $('<script type="module"></script>').text(code));
    $(script).replaceWith(inline.flatMap((node) => node.toArray()));
  }
}

/** Writes the CSP meta first in <head>, right after the charset, so the policy covers everything after it. */
function addPolicy($: CheerioAPI): void {
  const hashes = (selector: string) =>
    $(selector)
      .toArray()
      .map((el) => `'sha256-${createHash('sha256').update($(el).text(), 'utf8').digest('base64')}'`);
  const scripts = hashes('script:not([src]):not([type="application/ld+json"])');
  const styles = hashes('style');
  const charset = $('head meta[charset]');
  if (charset.length !== 1) throw new Error('single-file: <head> needs exactly one <meta charset>');
  charset.after(`<meta http-equiv="content-security-policy" content="${policy(scripts, styles)}">`);
}
