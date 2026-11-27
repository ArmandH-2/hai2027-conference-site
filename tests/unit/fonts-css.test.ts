import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { renderFontsCss } from '../../scripts/lib/fonts-css';

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const fontsCss = read('src/styles/fonts.css');
const GENERIC = new Set(['system-ui', 'sans-serif', 'serif', 'ui-serif']);

describe('fonts.css', () => {
  it('is what scripts/build-fonts-css.ts generates from the installed font packages', () => {
    // After a font package update, run `node scripts/build-fonts-css.ts` and commit the result.
    expect(fontsCss).toBe(renderFontsCss());
  });

  it('declares every family the token stacks name', () => {
    const declared = new Set([...fontsCss.matchAll(/font-family: "([^"]+)"/g)].map((match) => match[1]));
    const stacks = [...read('src/styles/tokens.css').matchAll(/--font-(?:display|reading):\s*([^;]+);/g)];
    const named = stacks.flatMap(([, stack]) => (stack ?? '').split(',').map((name) => name.trim().replaceAll('"', '')));
    expect(named.length).toBeGreaterThan(0);
    const missing = named.filter((name) => !GENERIC.has(name) && !name.startsWith('var(') && !declared.has(name));
    expect(missing).toEqual([]);
  });
});
