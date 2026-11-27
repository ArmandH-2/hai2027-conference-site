// WCAG 2.2 contrast for every text pair the design system puts together (design-system.md §2).
// The colours are read from src/styles/tokens.css itself, so the stylesheet stays the one source of truth.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Theme = ReadonlyMap<string, string>;

const TOKENS_CSS = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

const DARK_BLOCK = /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^}]*)\}\s*\}/;

/** `--name: #RRGGBB;` declarations in one rule body. Other tokens (sizes, radii) are skipped. */
function hexTokens(body: string): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const [, name, hex] of body.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-f]{6})\s*;/gi)) {
    if (name && hex) tokens.set(name, hex);
  }
  return tokens;
}

function parseThemes(css: string): { light: Theme; dark: Theme; darkOverrides: Theme } {
  const darkBody = DARK_BLOCK.exec(css)?.[1];
  // The light block is the top-level :root rule, read once the dark block (which nests its own :root) is removed.
  const lightBody = /:root\s*\{([^}]*)\}/.exec(css.replace(DARK_BLOCK, ''))?.[1];
  if (lightBody === undefined) throw new Error('tokens.css: no top-level :root block');
  if (darkBody === undefined) throw new Error('tokens.css: no :root block under @media (prefers-color-scheme: dark)');
  const light = hexTokens(lightBody);
  const darkOverrides = hexTokens(darkBody);
  // A token the dark theme does not set keeps its light value, as it does in the browser.
  return { light, dark: new Map([...light, ...darkOverrides]), darkOverrides };
}

/** WCAG 2.2 relative luminance of an sRGB colour. */
function luminance(hex: string): number {
  const channel = (offset: number) => {
    const c = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** [text, background, minimum ratio, where the pair appears]. Every pair is checked in both themes. */
const PAIRS: ReadonlyArray<readonly [string, string, number, string]> = [
  ['--ink', '--paper', 4.5, 'body text'],
  ['--heading', '--paper', 4.5, 'headings, table headers'],
  ['--muted', '--paper', 4.5, 'skippable metadata'],
  ['--action', '--paper', 4.5, 'links, secondary button label'],
  ['--action-hover', '--paper', 4.5, 'hovered link'],
  ['--action-hover', '--tint', 4.5, 'hovered secondary button'],
  ['--on-action', '--action', 4.5, 'primary button label'],
  ['--on-action', '--action-hover', 4.5, 'hovered primary button label'],
  ['--on-navy', '--navy', 4.5, 'text on the submission block and footer'],
  ['--action-on-navy', '--navy', 4.5, 'links on navy'],
  ['--navy', '--action-on-navy', 4.5, 'on-navy button label'],
  ['--focus', '--paper', 3, 'focus outline (non-text, WCAG 1.4.11)'],
];

const themes = parseThemes(TOKENS_CSS);

describe('tokens.css', () => {
  it('the dark theme only overrides tokens the light theme defines', () => {
    const unknown = [...themes.darkOverrides.keys()].filter((name) => !themes.light.has(name));
    expect(unknown).toEqual([]);
  });

  it('the submission block stays navy in the dark theme', () =>
    expect(themes.dark.get('--navy')?.toUpperCase()).toBe('#132B47'));
});

for (const [name, theme] of [
  ['light', themes.light],
  ['dark', themes.dark],
] as const) {
  describe(`contrast, ${name} theme`, () => {
    for (const [text, background, minimum, use] of PAIRS) {
      it(`${text} on ${background} ≥ ${minimum}:1 (${use})`, () => {
        const fg = theme.get(text);
        const bg = theme.get(background);
        expect(fg, `${text} is not a hex colour in tokens.css`).toBeDefined();
        expect(bg, `${background} is not a hex colour in tokens.css`).toBeDefined();
        expect(contrast(fg ?? '', bg ?? '')).toBeGreaterThanOrEqual(minimum);
      });
    }
  });
}
