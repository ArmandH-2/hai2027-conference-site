import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkCss } from '../../scripts/lib/css-rules';

const fixture = (name: string) => readFileSync(new URL(`../fixtures/${name}.css`, import.meta.url), 'utf8');

const good = fixture('good');
const FILE = '_astro/BaseLayout.css';

const check = (css: string) => checkCss(FILE, css);
const rulesOf = (css: string) => [...new Set(check(css).map((v) => v.rule))];
/** The good stylesheet plus one more rule, so the tokens it declares are in scope. */
const withRule = (css: string) => `${good}\n${css}`;

const RULES = ['css-radius', 'css-shadow', 'css-important', 'css-physical', 'css-gradient', 'css-line-height'] as const;

describe('checkCss fixtures', () => {
  it('accepts a stylesheet that keeps every limit', () => {
    expect(check(good)).toEqual([]);
  });

  it.each(RULES)('bad-%s.css fails that rule and no other', (rule) => {
    expect(rulesOf(fixture(`bad-${rule}`))).toEqual([rule]);
  });

  it('names the file, the selector and the declaration', () => {
    expect(check(fixture('bad-css-radius'))).toEqual([
      { file: FILE, rule: 'css-radius', detail: '.rounded-full { border-radius: calc(infinity * 1px) }' },
    ]);
  });

  it('names the at-rules around a nested rule', () => {
    const [violation] = check('@layer utilities { @media (width >= 48rem) { .md\\:ml-4 { margin-left: 16px } } }');
    expect(violation?.detail).toBe('@layer utilities › @media (width >= 48rem) › .md\\:ml-4 { margin-left: 16px }');
  });

  it('reports every offending declaration, not one per rule', () => {
    expect(check(fixture('bad-css-physical')).map((v) => v.detail)).toEqual([
      '.left-0 { left: 0 }',
      '.ml-4 { margin-left: 16px }',
    ]);
  });
});

describe('css-radius', () => {
  it.each([
    ['an arbitrary value', '.x { border-radius: 13px }'],
    ['a pill', '.x { border-radius: 9999px }'],
    ['a percentage', '.x { border-radius: 50% }'],
    ['one off-scale corner', '.x { border-radius: 4px 4px 6px 6px }'],
    ['an off-scale logical corner', '.x { border-start-start-radius: 2px }'],
    ['a token that resolves off the scale', ':root { --r-pill: 999px } .x { border-radius: var(--r-pill) }'],
    ['an elliptical radius', '.x { border-radius: 4px / 2px }'],
  ])('fails on %s', (_, css) => {
    expect(rulesOf(withRule(css))).toEqual(['css-radius']);
  });

  it.each([
    ['the control token', '.x { border-radius: var(--r-control) }'],
    ['the surface token by its value', '.x { border-radius: 8px }'],
    ['zero', '.x { border-radius: 0 }'],
    ['a CSS-wide keyword', '.x { border-radius: inherit }'],
    ['the tokens on a logical corner', '.x { border-end-end-radius: var(--r-surface) }'],
  ])('accepts %s', (_, css) => {
    expect(check(withRule(css))).toEqual([]);
  });

  it('accepts the tokens by name even where they are not declared', () => {
    expect(check('.x { border-radius: var(--r-control) } .y { border-end-end-radius: var(--r-surface) }')).toEqual([]);
  });
});

describe('css-shadow', () => {
  it.each([
    ['a box shadow', '.x { box-shadow: 0 1px 3px #0000001a }'],
    ['a Tailwind ring', '.x { --tw-ring-shadow: 0 0 0 2px #0b7166; box-shadow: var(--tw-ring-shadow) }'],
    ['the float shadow plus another', '.x { box-shadow: var(--shadow-float), 0 0 0 1px #000 }'],
    ['a text shadow', '.x { text-shadow: 0 1px 1px #0003 }'],
    ['a drop-shadow filter', '.x { filter: drop-shadow(0 1px 1px #0003) }'],
  ])('fails on %s', (_, css) => {
    expect(rulesOf(withRule(css))).toEqual(['css-shadow']);
  });

  it.each([
    ['none', '.x { box-shadow: none; text-shadow: none }'],
    ['the float token', '.x { box-shadow: var(--shadow-float) }'],
    ['the float value, spaced differently', '.x { box-shadow: 0 1px 2px #0f2a470f,0 2px 8px #0f2a470d }'],
    ['a filter without a shadow', '.x { filter: grayscale(1) }'],
  ])('accepts %s', (_, css) => {
    expect(check(withRule(css))).toEqual([]);
  });
});

describe('css-important', () => {
  it('fails on !important in a custom property', () => {
    expect(rulesOf('.x { --gap: 0 !important }')).toEqual(['css-important']);
  });

  it('only exempts the exact preflight rule', () => {
    expect(rulesOf('[hidden] { display: none !important }')).toEqual(['css-important']);
    expect(rulesOf('[hidden]:where(:not([hidden=until-found])) { display: block !important }')).toEqual([
      'css-important',
    ]);
  });
});

describe('css-physical', () => {
  it.each([
    ['right', '.x { right: 0 }'],
    ['padding-right', '.x { padding-right: 8px }'],
    ['a left border', '.x { border-left: 1px solid }'],
    ['a right border colour', '.x { border-right-color: #000 }'],
    ['a physical corner', '.x { border-top-left-radius: 4px }'],
    ['scroll padding on one side', '.x { scroll-padding-left: 8px }'],
    ['text-align: left', '.x { text-align: left }'],
    ['text-align: right through a token', ':root { --align: right } .x { text-align: var(--align) }'],
    ['float: right', '.x { float: right }'],
    ['clear: left', '.x { clear: left }'],
    ['inset pinned to one side', '.x { inset: 0 auto 0 0 }'],
    ['margin longhand with unequal sides', '.x { margin: 0 8px 0 0 }'],
    ['padding longhand with unequal sides', '.x { padding: 4px 8px 4px 12px }'],
    ['border widths with unequal sides', '.x { border-width: 0 1px 0 0 }'],
    ['radii rounding one side', '.x { border-radius: 4px 0 0 4px }'],
    ['radii in two values', '.x { border-radius: 4px 0 }'],
  ])('fails on %s', (_, css) => {
    expect(rulesOf(withRule(css))).toEqual(['css-physical']);
  });

  it.each([
    ['logical sides', '.x { margin-inline-start: 8px; padding-inline: 4px; inset-inline-end: 0 }'],
    ['logical borders', '.x { border-inline-start: 1px solid }'],
    ['text-align: start', '.x { text-align: end }'],
    ['mirrored longhands', '.x { margin: 0 8px; padding: 4px 8px 12px; inset: 0 auto 0 auto }'],
    ['top corners only', '.x { border-radius: 4px 4px 0 0 }'],
    ['a custom property named after a side', '.x { --left: 0 }'],
  ])('accepts %s', (_, css) => {
    expect(check(withRule(css))).toEqual([]);
  });
});

describe('css-gradient', () => {
  it.each([
    ['a radial gradient', '.x { background: radial-gradient(#fff, #000) }'],
    ['a conic gradient', '.x { background-image: conic-gradient(red, blue) }'],
    ['a repeating gradient', '.x { background: repeating-linear-gradient(45deg, #000 0 2px, #fff 2px 4px) }'],
    ['a gradient held in a custom property', '.x { --bg: linear-gradient(#fff, #000) }'],
    ['gradient text', '.x { background-clip: text; background-image: LINEAR-GRADIENT(#fff, #000) }'],
  ])('fails on %s', (_, css) => {
    expect(rulesOf(withRule(css))).toEqual(['css-gradient']);
  });
});

describe('css-line-height', () => {
  it.each([
    ['a px line height', '.x { line-height: 24px }'],
    ['px inside calc', '.x { line-height: calc(1em + 4px) }'],
    ['px in the font shorthand', '.x { font: 16px/20px serif }'],
    ['a px fallback', '.x { line-height: var(--missing, 20px) }'],
  ])('fails on %s', (_, css) => {
    expect(rulesOf(withRule(css))).toEqual(['css-line-height']);
  });

  it.each([
    ['a unitless value', '.x { line-height: 1.5 }'],
    ['per-script tokens', '.x { line-height: var(--lh-body) }'],
    ['the lh unit', '.x { min-height: 1lh; line-height: 1 }'],
    ['a px size in the font shorthand', '.x { font: 16px/1.5 serif }'],
  ])('accepts %s', (_, css) => {
    expect(check(withRule(css))).toEqual([]);
  });
});

describe('custom properties', () => {
  it('survives a reference cycle', () => {
    expect(rulesOf(':root { --a: var(--b); --b: var(--a) } .x { line-height: var(--a) }')).toEqual([]);
  });

  it('throws rather than check only some of a value with too many combinations', () => {
    // Nine properties with two values each: 512 combinations, past the cap of 256.
    const names = Array.from({ length: 9 }, (_, i) => `--v${i}`);
    const css = `:root { ${names.map((n) => `${n}: 1`).join('; ')} } .y { ${names.map((n) => `${n}: 2`).join('; ')} }`;
    expect(() => check(`${css} .x { filter: ${names.map((n) => `var(${n})`).join(' ')} }`)).toThrow(/more than 256/);
  });
});
