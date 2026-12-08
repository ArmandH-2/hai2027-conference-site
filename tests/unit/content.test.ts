// The real content files are validated by the build (src/content.config.ts, src/lib/content.ts); these tests
// pin the parity check itself on small stand-ins.
import { describe, expect, it } from 'vitest';
import { isoDate, parityProblems, type PageContent } from '../../src/lib/content-schema';

const theme = (id: number, topics: number) => ({ id, title: `Theme ${id}`, topics: Array(topics).fill('topic') });
const cfp = (topicCounts: number[]) =>
  ({ page: 'call-for-papers', themes: topicCounts.map((n, i) => theme(i + 1, n)) }) as unknown as PageContent;
const home = { page: 'home' } as PageContent;
const official = [7, 7, 9, 6, 6, 5];

const site = [
  { id: 'ar/home', data: home },
  { id: 'en/home', data: home },
  { id: 'ar/call-for-papers', data: cfp(official) },
  { id: 'en/call-for-papers', data: cfp(official) },
];

describe('content parity', () => {
  it('passes when both languages have the same pages and themes', () => {
    expect(parityProblems(site)).toEqual([]);
  });

  it('reports a page that exists in one language only', () => {
    expect(parityProblems(site.filter(({ id }) => id !== 'en/home'))).toEqual(['home: missing in en']);
  });

  it('reports themes whose sub-topic counts differ between languages', () => {
    const changed = site.map((e) => (e.id === 'en/call-for-papers' ? { ...e, data: cfp([7, 7, 8, 6, 6, 5]) } : e));
    expect(parityProblems(changed)).toEqual([
      'call-for-papers: themes differ (ar 1:7 2:7 3:9 4:6 5:6 6:5; en 1:7 2:7 3:8 4:6 5:6 6:5)',
    ]);
  });

  it('reports themes missing from one language', () => {
    const changed = site.map((e) => (e.id === 'ar/call-for-papers' ? { ...e, data: cfp(official.slice(0, 5)) } : e));
    expect(parityProblems(changed)).toHaveLength(1);
  });

  it('accepts a French call for papers with the same themes', () => {
    expect(parityProblems([...site, { id: 'fr/call-for-papers', data: cfp(official) }])).toEqual([]);
  });

  it('reports French themes that differ from the Arabic ones', () => {
    expect(parityProblems([...site, { id: 'fr/call-for-papers', data: cfp([7, 7, 9, 6, 5, 5]) }])).toEqual([
      'call-for-papers: themes differ (ar 1:7 2:7 3:9 4:6 5:6 6:5; fr 1:7 2:7 3:9 4:6 5:5 6:5)',
    ]);
  });

  it('reports a file whose name or folder does not match its page', () => {
    expect(parityProblems([...site, { id: 'ar/about', data: home }])).toEqual(['ar/about: expected pages/{ar,en}/home.yaml']);
    expect(parityProblems([...site, { id: 'fr/home', data: home }])).toEqual(['fr/home: expected pages/{ar,en}/home.yaml']);
  });
});

describe('isoDate', () => {
  it('accepts only real calendar days written YYYY-MM-DD', () => {
    expect(isoDate.safeParse('2027-02-28').success).toBe(true);
    expect(isoDate.safeParse('2028-02-29').success).toBe(true);
    expect(isoDate.safeParse('2027-02-30').success).toBe(false);
    expect(isoDate.safeParse('2027-2-3').success).toBe(false);
  });
});
