import { describe, expect, it } from 'vitest';
import { ar } from '../../src/i18n/ar';
import { en } from '../../src/i18n/en';
import { t } from '../../src/i18n';

type Tree = { [key: string]: string | Tree };

/** Every string in the tree with its dotted key path, e.g. "dates.columns.date". */
function leaves(tree: Tree, prefix = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [[`${prefix}${key}`, value] as [string, string]] : leaves(value, `${prefix}${key}.`),
  );
}

const placeholdersOf = (text: string): string[] => text.match(/\{\w+\}/g) ?? [];

/** Each string's placeholders, sorted, by key path. */
function placeholdersByEntry(tree: Tree): Map<string, string> {
  return new Map(leaves(tree).map(([path, text]) => [path, placeholdersOf(text).sort().join(' ')]));
}

const locales = { ar, en } as const;

describe('UI strings', () => {
  it('have the same keys in Arabic and English', () => {
    const entries = (tree: Tree) => [...placeholdersByEntry(tree).keys()];
    expect(entries(ar)).toEqual(entries(en));
  });

  it('use the same placeholders in each Arabic and English pair', () => {
    expect(placeholdersByEntry(ar)).toEqual(placeholdersByEntry(en));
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
