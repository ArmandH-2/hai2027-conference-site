import { describe, expect, it } from 'vitest';
import { ar } from '../../src/i18n/ar';
import { en } from '../../src/i18n/en';
import { NAV, navItems } from '../../src/lib/navigation';
import { PAGES, pagePath } from '../../src/lib/routes';

describe('primary navigation', () => {
  it('has the seven items of the sitemap, in order', () => {
    const labels = navItems(en, 'en', 'home').map((item) => item.label);
    expect(labels).toEqual(['About', 'Call for papers', 'Submit', 'Program', 'Dates', 'Attend', 'Contact']);
  });

  it('reaches every page except Home (the brand links there) exactly once, plus the remote section', () => {
    const entries = NAV.flatMap((item) => ('page' in item ? [item] : item.entries));
    const pages = entries.filter((entry) => !entry.hash).map((entry) => entry.page);
    expect([...pages].sort()).toEqual(PAGES.filter((page) => page !== 'home').sort());
    expect(entries.filter((entry) => entry.hash)).toEqual([{ page: 'venue', hash: 'remote' }]);
  });

  it('marks only the current page, and the group that holds it', () => {
    const items = navItems(ar, 'ar', 'venue');
    const attend = items.find((item) => item.kind === 'group' && item.label === ar.nav.groups.attend);
    expect(attend).toMatchObject({ current: true });
    const current = items.flatMap((item) => (item.kind === 'link' ? [item] : item.links)).filter((l) => l.current);
    expect(current).toEqual([{ page: 'venue', label: ar.nav.links.venue, href: pagePath('ar', 'venue'), current: true }]);
    expect(items.some((item) => item.kind === 'group' && item.label === ar.nav.groups.about && item.current)).toBe(false);
  });
});
