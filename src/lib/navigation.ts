import type { UiStrings } from '../i18n/ui';
import { pagePath, type PageId, type SiteLocale } from './routes';

/**
 * The primary navigation (docs/ux/sitemap-and-navigation.md, "Primary navigation"): seven items, two of them
 * disclosure groups. The header bar, the menu dialog and the footer site map all read this one list.
 */
type Entry = { page: PageId; hash?: 'remote' };
type Item = Entry | { group: keyof UiStrings['nav']['groups']; entries: readonly Entry[] };

export const NAV: readonly Item[] = [
  { group: 'about', entries: [{ page: 'committees' }, { page: 'keynotes' }, { page: 'partners' }] },
  { page: 'call-for-papers' },
  { page: 'submit' },
  { page: 'program' },
  { page: 'dates' },
  { group: 'attend', entries: [{ page: 'attend' }, { page: 'venue' }, { page: 'venue', hash: 'remote' }] },
  { page: 'contact' },
];

export interface NavLink {
  page: PageId;
  label: string;
  href: string;
  /** True only for the link to the page being shown; a link to a section of it (#remote) is not the page. */
  current: boolean;
}

export type NavItem =
  | ({ kind: 'link' } & NavLink)
  | { kind: 'group'; id: string; label: string; links: NavLink[]; current: boolean };

function link(ui: UiStrings, locale: SiteLocale, current: PageId, { page, hash }: Entry): NavLink {
  return {
    page,
    label: hash ? ui.nav[hash] : ui.nav.links[page],
    href: pagePath(locale, page, hash),
    current: !hash && page === current,
  };
}

/** The navigation with labels, links and the current page resolved for one page. */
export function navItems(ui: UiStrings, locale: SiteLocale, current: PageId): NavItem[] {
  return NAV.map((item) => {
    if ('page' in item) return { kind: 'link', ...link(ui, locale, current, item) };
    const links = item.entries.map((entry) => link(ui, locale, current, entry));
    return {
      kind: 'group',
      id: `nav-${item.group}`,
      label: ui.nav.groups[item.group],
      links,
      current: links.some((l) => l.current),
    };
  });
}
