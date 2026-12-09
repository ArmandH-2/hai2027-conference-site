import { describe, expect, it } from 'vitest';
import { ar } from '../../src/i18n/ar';
import { en } from '../../src/i18n/en';
import { NAV, navItems } from '../../src/lib/navigation';
import { PAGES, pagePath } from '../../src/lib/routes';

describe('primary navigation', () => {
  it('has the seven links of the sitemap, in order', () => {
    const labels = navItems(en, 'en', 'home').map((item) => item.label);
    expect(labels).toEqual(['Call for papers', 'Submit', 'Key dates', 'Program', 'Committees', 'Venue', 'Contact']);
  });

  it('reaches every page except Home (the brand links there) exactly once', () => {
    expect([...NAV].sort()).toEqual(PAGES.filter((page) => page !== 'home').sort());
  });

  it('marks only the current page', () => {
    const current = navItems(ar, 'ar', 'venue').filter((link) => link.current);
    expect(current).toEqual([{ page: 'venue', label: ar.nav.links.venue, href: pagePath('ar', 'venue'), current: true }]);
  });
});
