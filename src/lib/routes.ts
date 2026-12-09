export type SiteLocale = 'ar' | 'en';

/**
 * Every page, in the order an author needs them. The one list that navigation, sitemap and tests read.
 * Keynote speakers, Partners and Register to attend come back when the organizers supply their content (PRD D12).
 */
export const PAGES = [
  'home',
  'call-for-papers',
  'submit',
  'dates',
  'program',
  'committees',
  'venue',
  'contact',
] as const;

export type PageId = (typeof PAGES)[number];

// Astro gives the base with or without a trailing slash depending on config; always end with one.
// Plain Node (the Playwright tests) has no import.meta.env: paths then start at "/" and the caller adds the base.
const BASE = (import.meta.env?.BASE_URL ?? '/').replace(/\/*$/, '/');

/** Path below the base: every page lives under its locale (ar/ or en/); a home page has no further slug. */
function slugOf(locale: SiteLocale, page: PageId): string {
  return page === 'home' ? `${locale}/` : `${locale}/${page}/`;
}

export function pagePath(locale: SiteLocale, page: PageId, hash?: string): string {
  return `${BASE}${slugOf(locale, page)}${hash ? `#${hash}` : ''}`;
}

/** The single French page; not part of PAGES because it has no Arabic or English twin. */
export const FR_PATH = `${BASE}fr/`;
/** The French call for papers is published (PRD O2); false hides every link to it and its hreflang entries. */
export const FR_PUBLISHED = true;

/** Entries for getStaticPaths of the catch-all route. */
export function staticPaths(): {
  params: { path: string };
  props: { locale: SiteLocale; page: PageId };
}[] {
  return (['ar', 'en'] as const).flatMap((locale) =>
    PAGES.map((page) => ({
      params: { path: slugOf(locale, page).replace(/\/$/, '') },
      props: { locale, page },
    })),
  );
}
