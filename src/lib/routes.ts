export type SiteLocale = 'ar' | 'en';

/** Every page, in the order an author needs them. The one list that navigation, sitemap and tests read. */
export const PAGES = [
  'home',
  'call-for-papers',
  'submit',
  'dates',
  'program',
  'keynotes',
  'committees',
  'partners',
  'venue',
  'attend',
  'contact',
] as const;

export type PageId = (typeof PAGES)[number];

// Astro gives the base with or without a trailing slash depending on config; always end with one.
const BASE = import.meta.env.BASE_URL.replace(/\/*$/, '/');

/** Path below the base: Arabic has no prefix, English lives under en/; the home page has no slug. */
function slugOf(locale: SiteLocale, page: PageId): string {
  const prefix = locale === 'en' ? 'en/' : '';
  return page === 'home' ? prefix : `${prefix}${page}/`;
}

export function pagePath(locale: SiteLocale, page: PageId, hash?: string): string {
  return `${BASE}${slugOf(locale, page)}${hash ? `#${hash}` : ''}`;
}

/** The single French page; not part of PAGES because it has no Arabic or English twin. */
export const FR_PATH = `${BASE}fr/`;
/** Flipped to true when the French text arrives. */
export const FR_PUBLISHED = false;

/** Entries for getStaticPaths of the catch-all route. The Arabic home has no path parameter. */
export function staticPaths(): {
  params: { path: string | undefined };
  props: { locale: SiteLocale; page: PageId };
}[] {
  return (['ar', 'en'] as const).flatMap((locale) =>
    PAGES.map((page) => ({
      params: { path: slugOf(locale, page).replace(/\/$/, '') || undefined },
      props: { locale, page },
    })),
  );
}
