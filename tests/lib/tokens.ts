// Reads the colour tokens from src/styles/tokens.css, so tests check the stylesheet itself (one source of truth).
import { readFileSync } from 'node:fs';

export type Theme = ReadonlyMap<string, string>;

/** tokens.css with its comments removed. */
export const TOKENS_CSS = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
);

const DARK_BLOCK = /@media\s*screen\s+and\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^}]*)\}\s*\}/;

/** `--name: #RRGGBB;` declarations in one rule body. Other tokens (sizes, radii) are skipped. */
function hexTokens(body: string): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const [, name, hex] of body.matchAll(/(--[\w-]+)\s*:\s*(#[0-9a-f]{6})\s*;/gi)) {
    if (name && hex) tokens.set(name, hex);
  }
  return tokens;
}

export function parseThemes(css: string): { light: Theme; dark: Theme; darkOverrides: Theme } {
  const darkBody = DARK_BLOCK.exec(css)?.[1];
  // The light block is the top-level :root rule, read once the dark block (which nests its own :root) is removed.
  const lightBody = /:root\s*\{([^}]*)\}/.exec(css.replace(DARK_BLOCK, ''))?.[1];
  if (lightBody === undefined) throw new Error('tokens.css: no top-level :root block');
  if (darkBody === undefined) throw new Error('tokens.css: no :root block under @media screen and (prefers-color-scheme: dark)');
  const light = hexTokens(lightBody);
  const darkOverrides = hexTokens(darkBody);
  // A token the dark theme does not set keeps its light value, as it does in the browser.
  return { light, dark: new Map([...light, ...darkOverrides]), darkOverrides };
}
