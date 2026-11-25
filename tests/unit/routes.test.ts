import { describe, expect, it } from 'vitest';
import { FR_PATH, FR_PUBLISHED, PAGES, pagePath, staticPaths } from '../../src/lib/routes';

describe('pagePath', () => {
  it('maps the Arabic home page to ar/ under the base', () => {
    expect(pagePath('ar', 'home')).toBe('/conferences/hai2027/ar/');
  });

  it('prefixes every page with its locale and ends with a slash', () => {
    expect(pagePath('en', 'dates')).toBe('/conferences/hai2027/en/dates/');
    expect(pagePath('en', 'home')).toBe('/conferences/hai2027/en/');
    expect(pagePath('ar', 'dates')).toBe('/conferences/hai2027/ar/dates/');
  });

  it('appends a hash after the trailing slash', () => {
    expect(pagePath('en', 'venue', 'remote')).toBe('/conferences/hai2027/en/venue/#remote');
  });
});

describe('FR_PATH', () => {
  it('is the French page under the base, unpublished until the text arrives', () => {
    expect(FR_PATH).toBe('/conferences/hai2027/fr/');
    expect(FR_PUBLISHED).toBe(false);
  });
});

describe('staticPaths', () => {
  const paths = staticPaths();

  it('has one entry per page and locale', () => {
    expect(paths).toHaveLength(22);
    expect(paths).toHaveLength(PAGES.length * 2);
  });

  it('uses ar and en for the two home pages', () => {
    const homes = paths.filter((p) => p.props.page === 'home');
    expect(homes.map((p) => p.params.path)).toEqual(['ar', 'en']);
  });

  it('puts every Arabic page under ar/ and every English page under en/', () => {
    for (const { params, props } of paths) {
      expect(params.path).toMatch(new RegExp(`^${props.locale}(/|$)`));
    }
  });

  it('keeps every path ASCII, with no duplicates', () => {
    const keys = paths.map((p) => p.params.path ?? '');
    expect(keys.every((k) => /^[\x20-\x7e]*$/.test(k))).toBe(true);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('agrees with pagePath for every entry', () => {
    for (const { params, props } of paths) {
      expect(pagePath(props.locale, props.page)).toBe(`/conferences/hai2027/${params.path}/`);
    }
  });
});
