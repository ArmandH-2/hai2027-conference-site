import { describe, expect, it } from 'vitest';
import { ar } from '../../src/i18n/ar';
import { en } from '../../src/i18n/en';
import { t } from '../../src/i18n';

type Tree = { [key: string]: string | Tree };

/** Every string in the tree with its dotted key path, e.g. "dates.daysLeft.few". */
function leaves(tree: Tree, prefix = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [[`${prefix}${key}`, value] as [string, string]] : leaves(value, `${prefix}${key}.`),
  );
}

const placeholdersOf = (text: string): string[] => text.match(/\{\w+\}/g) ?? [];

/** Plural objects hold one string per category; placeholders are compared across all forms of one entry. */
function placeholdersByEntry(tree: Tree): Map<string, string> {
  const byEntry = new Map<string, Set<string>>();
  for (const [path, text] of leaves(tree)) {
    const entry = path.replace(/\.(zero|one|two|few|many|other)$/, '');
    const set = byEntry.get(entry) ?? new Set<string>();
    placeholdersOf(text).forEach((p) => set.add(p));
    byEntry.set(entry, set);
  }
  return new Map([...byEntry].map(([entry, set]) => [entry, [...set].sort().join(' ')]));
}

const locales = { ar, en } as const;

describe('UI strings', () => {
  it('have the same keys in Arabic and English, apart from plural categories', () => {
    const entries = (tree: Tree) => [...placeholdersByEntry(tree).keys()];
    expect(entries(ar)).toEqual(entries(en));
  });

  it('use the same placeholders in each Arabic and English pair', () => {
    expect(placeholdersByEntry(ar)).toEqual(placeholdersByEntry(en));
  });

  it('give Arabic plurals all of one, two, few, many and other, and English one and other', () => {
    const categories = (tree: Tree, entry: string) =>
      leaves(tree).filter(([path]) => path.startsWith(`${entry}.`)).map(([path]) => path.slice(entry.length + 1));
    expect(categories(ar, 'dates.daysLeft').sort()).toEqual(['few', 'many', 'one', 'other', 'two']);
    expect(categories(en, 'dates.daysLeft').sort()).toEqual(['one', 'other']);
  });

  it('are never empty', () => {
    for (const [name, tree] of Object.entries(locales)) {
      for (const [path, text] of leaves(tree)) expect(text.trim(), `${name}.${path}`).not.toBe('');
    }
  });

  it('contain no em dash', () => {
    for (const [name, tree] of Object.entries(locales)) {
      for (const [path, text] of leaves(tree)) expect(text, `${name}.${path}`).not.toContain('—');
    }
  });

  it('never narrate the interface (V21)', () => {
    const narrating = /^(Click|Tap|This button|Below|Here you)/i;
    for (const [name, tree] of Object.entries(locales)) {
      for (const [path, text] of leaves(tree)) expect(text, `${name}.${path}`).not.toMatch(narrating);
    }
  });

  it('are picked by locale', () => {
    expect(t('ar')).toBe(ar);
    expect(t('en')).toBe(en);
  });
});
