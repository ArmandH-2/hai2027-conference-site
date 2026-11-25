import { describe, expect, it } from 'vitest';
import { links } from '../../src/config/links';
import { site, submissionUrl } from '../../src/config/site';

describe('submissionUrl', () => {
  it('returns the Forms URL for the forms system', () =>
    expect(submissionUrl({ submission: { system: 'forms' } }, links)).toBe(links.submissionForms));

  it('throws when cmt is active but its link is missing', () =>
    expect(() =>
      submissionUrl({ submission: { system: 'cmt' } }, { ...links, submissionCmt: null }),
    ).toThrow("submission.system is 'cmt' but links.submissionCmt is not set"));

  it('returns the CMT URL when set', () =>
    expect(
      submissionUrl({ submission: { system: 'cmt' } }, { ...links, submissionCmt: 'https://cmt3.research.microsoft.com/HAI2027' }),
    ).toBe('https://cmt3.research.microsoft.com/HAI2027'));

  it('defaults to the real config', () => expect(submissionUrl()).toBe(links.submissionForms));
});

it('contact email is on the IUL domain', () => expect(site.contactEmail).toMatch(/@iul\.edu\.lb$/));
