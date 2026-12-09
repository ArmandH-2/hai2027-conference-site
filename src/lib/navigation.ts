import type { UiStrings } from '../i18n/ui';
import { pagePath, type PageId, type SiteLocale } from './routes';

/**
 * The primary navigation (docs/ux/sitemap-and-navigation.md, "Primary navigation"): every page but Home (the brand
 * links to it), as seven flat links. The header bar, the menu dialog and the footer site map all read this one list.
 */
export const NAV = ['call-for-papers', 'submit', 'dates', 'program', 'committees', 'venue', 'contact'] as const satisfies readonly PageId[];

export interface NavLink {
  page: PageId;
  label: string;
  href: string;
  /** True only for the link to the page being shown. */
  current: boolean;
}

/** The navigation with labels, links and the current page resolved for one page. */
export function navItems(ui: UiStrings, locale: SiteLocale, current: PageId): NavLink[] {
  return NAV.map((page) => ({ page, label: ui.nav.links[page], href: pagePath(locale, page), current: page === current }));
}
