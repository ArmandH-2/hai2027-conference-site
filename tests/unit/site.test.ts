import { describe, expect, it } from 'vitest';
import { links } from '../../src/config/links';
import { site, telHref } from '../../src/config/site';
import { isAllowedUrl } from '../../src/lib/url';

it('sends authors to the conference page on Microsoft CMT', () =>
  expect(links.submission).toBe('https://cmt3.research.microsoft.com/HAI2027'));

it('contact email, once confirmed, is on the IUL domain', () => {
  if (site.contactEmail !== null) expect(site.contactEmail).toMatch(/@iul\.edu\.lb$/);
});

describe('coordinator phones', () => {
  it('has the three numbers of the official page', () => expect(site.coordinatorPhones).toHaveLength(3));

  it.each(site.coordinatorPhones)('%s becomes a tel: link the guard accepts', (phone) => {
    expect(telHref(phone)).toMatch(/^tel:\+961\d+$/);
    expect(isAllowedUrl(telHref(phone), [])).toBe(true);
  });
});
