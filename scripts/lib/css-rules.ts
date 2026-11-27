// Checks one built stylesheet against the design system's limits (rulebook §2 V10 and §3, design-system §4)
// and the logical-properties rule (docs/ux/rtl-and-bidi.md). The Tailwind theme reset in global.css removes
// most off-system utilities, but not the ones Tailwind hard-codes (`rounded-full`, gradients, `left-*`,
// `leading-<n>`) or arbitrary values (`rounded-[13px]`), so the CSS is checked as the browser reads it.
// Pure: CSS text in, violations out. scripts/check-dist.ts runs it on every built stylesheet.
import postcss, { type AtRule, type Declaration, type Node, type Rule } from 'postcss';
import type { Violation } from './dist-rules.ts';

type Report = (rule: string, decl: Declaration) => void;
/** Every value each custom property is given anywhere in the sheet (themes and scripts set different ones). */
type Definitions = ReadonlyMap<string, readonly string[]>;

/** design-system §4: exactly two radii, used by name or by value. */
const RADIUS_TOKENS = ['--r-control', '--r-surface'];
/** design-system §4: the one shadow, for layers that float above the page. */
const SHADOW_TOKEN = '--shadow-float';
/** Tailwind preflight keeps `hidden` elements hidden whatever a utility says: the one !important allowed. */
const PREFLIGHT_HIDDEN = '[hidden]:where(:not([hidden=until-found]))';

const CSS_WIDE = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);
const ZERO = /^0(?:[a-z]+|%)?$/i;
const RADIUS_PROPERTY = /^border(?:-[a-z]+)*-radius$/;
const PHYSICAL_PROPERTY = /(?:^|-)(?:left|right)(?:-|$)/;
const PHYSICAL_KEYWORD_PROPERTIES = new Set(['text-align', 'float', 'clear']);
/** Shorthands whose four values run top, right, bottom, left: the second and fourth must match to mirror. */
const SIDE_SHORTHANDS = new Set([
  'inset',
  'margin',
  'padding',
  'scroll-margin',
  'scroll-padding',
  'border-width',
  'border-style',
  'border-color',
]);
const GRADIENT = /\b(?:linear|radial|conic)-gradient\(/i;
const DROP_SHADOW = /\bdrop-shadow\(/i;
const PX = /\dpx\b/i;
/** The line height in the `font` shorthand follows a slash: `16px/20px serif`. */
const FONT_LINE_HEIGHT_PX = /\/\s*\S*\dpx\b/i;
/**
 * Caps how many combinations var() resolution explores, so a pathological sheet can't blow up the check.
 * Going past it throws instead of checking a subset: a value left unchecked must fail the build, not pass it.
 */
const MAX_RESOLUTIONS = 256;

export function checkCss(file: string, css: string): Violation[] {
  const root = postcss.parse(css, { from: file });
  const violations: Violation[] = [];
  const report: Report = (rule, decl) => violations.push({ file, rule, detail: describe(decl) });

  const definitions = new Map<string, string[]>();
  root.walkDecls(/^--/, (decl) => {
    definitions.set(decl.prop, [...(definitions.get(decl.prop) ?? []), decl.value]);
  });
  const allowedRadii = allowedValues(RADIUS_TOKENS, definitions);
  const allowedShadows = allowedValues([SHADOW_TOKEN], definitions);

  root.walkDecls((decl) => {
    if (GRADIENT.test(decl.value)) report('css-gradient', decl);
    if (decl.important && !isPreflightHidden(decl)) report('css-important', decl);
    const prop = decl.prop.toLowerCase();
    if (prop.startsWith('--')) return; // a custom property is checked where a real property uses it

    const values = resolve(decl.value, definitions);
    if (isRadiusViolation(prop, values, allowedRadii)) report('css-radius', decl);
    if (isShadowViolation(prop, values, allowedShadows)) report('css-shadow', decl);
    if (isPhysical(prop, values)) report('css-physical', decl);
    if (isPxLineHeight(prop, values)) report('css-line-height', decl);
  });
  return violations;
}

/** The tokens by name, plus every value the sheet gives them. */
function allowedValues(tokens: readonly string[], definitions: Definitions): Set<string> {
  return new Set([
    ...tokens.map((token) => `var(${token})`),
    ...tokens.flatMap((token) => (definitions.get(token) ?? []).flatMap((v) => resolve(v, definitions))).map(normalize),
  ]);
}

function isAllowed(value: string, allowed: ReadonlySet<string>): boolean {
  const normalized = normalize(value);
  return ZERO.test(normalized) || CSS_WIDE.has(normalized) || allowed.has(normalized);
}

function isPreflightHidden(decl: Declaration): boolean {
  return selectorOf(decl) === PREFLIGHT_HIDDEN && decl.prop === 'display' && decl.value.trim() === 'none';
}

function isRadiusViolation(prop: string, values: string[], allowedRadii: ReadonlySet<string>): boolean {
  // Each radius on its own, on both sides of an elliptical "/".
  return RADIUS_PROPERTY.test(prop) && !values.every((v) => splitTopLevel(v, /[\s/]/).every((r) => isAllowed(r, allowedRadii)));
}

function isShadowViolation(prop: string, values: string[], allowedShadows: ReadonlySet<string>): boolean {
  switch (prop) {
    case 'box-shadow':
      return !values.every((v) => normalize(v) === 'none' || isAllowed(v, allowedShadows));
    case 'text-shadow':
      return !values.every((v) => normalize(v) === 'none' || CSS_WIDE.has(normalize(v)));
    case 'filter':
    case 'backdrop-filter':
      return values.some((v) => DROP_SHADOW.test(v));
    default:
      return false;
  }
}

/** A property or value that names a physical side, so it does not mirror between Arabic and English. */
function isPhysical(prop: string, values: string[]): boolean {
  if (PHYSICAL_PROPERTY.test(prop)) return true;
  if (PHYSICAL_KEYWORD_PROPERTIES.has(prop)) return values.some((v) => /^(?:left|right)$/i.test(v.trim()));
  if (SIDE_SHORTHANDS.has(prop)) {
    return values.some((v) => {
      const sides = splitTopLevel(v, /\s/);
      return sides.length === 4 && sides[1] !== sides[3];
    });
  }
  if (prop === 'border-radius') {
    // Corners run top-left, top-right, bottom-right, bottom-left; each side of a "/" is one set of radii.
    return values.some((v) =>
      splitTopLevel(v, /\//).some((radii) => {
        const [a, b = a, c = a, d = b] = splitTopLevel(radii, /\s/);
        return a !== b || c !== d;
      }),
    );
  }
  return false;
}

function isPxLineHeight(prop: string, values: string[]): boolean {
  if (prop === 'line-height') return values.some((v) => PX.test(v));
  if (prop === 'font') return values.some((v) => FONT_LINE_HEIGHT_PX.test(v));
  return false;
}

/**
 * Every value `value` can take once each var() is replaced by a value the sheet gives that property,
 * or by its fallback, which applies wherever the property is unset. A var() with neither, or one in a
 * reference cycle, stays as written.
 */
function resolve(value: string, definitions: Definitions, seen: ReadonlySet<string> = new Set()): string[] {
  const start = value.search(/\bvar\(/i);
  if (start === -1) return [value];
  const open = start + 'var'.length;
  const close = closingParen(value, open);
  if (close === -1) return [value];

  const [name = '', ...fallbackParts] = splitTopLevel(value.slice(open + 1, close), /,/, false);
  const property = name.trim();
  const replacements = seen.has(property)
    ? []
    : (definitions.get(property) ?? []).flatMap((v) => resolve(v, definitions, new Set([...seen, property])));
  if (fallbackParts.length > 0) replacements.push(...resolve(fallbackParts.join(',').trim(), definitions, seen));
  if (replacements.length === 0) replacements.push(`var(${property})`);

  const prefix = value.slice(0, start);
  const suffixes = resolve(value.slice(close + 1), definitions, seen);
  const results = new Set<string>();
  for (const replacement of replacements) {
    for (const suffix of suffixes) {
      results.add(prefix + replacement + suffix);
      if (results.size > MAX_RESOLUTIONS) {
        throw new Error(`css-rules: "${value}" has more than ${MAX_RESOLUTIONS} possible values through var()`);
      }
    }
  }
  return [...results];
}

/** The index of the parenthesis that closes the one at `open`, skipping quoted strings; -1 if none. */
function closingParen(value: string, open: number): number {
  let depth = 0;
  let quote = '';
  for (let i = open; i < value.length; i++) {
    const ch = value[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') depth++;
    else if (ch === ')' && --depth === 0) return i;
  }
  return -1;
}

/** Splits at separators outside parentheses and quotes; trims and drops empty parts unless `trim` is false. */
function splitTopLevel(value: string, separator: RegExp, trim = true): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;
  let quote = '';
  for (const ch of value) {
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (depth === 0 && separator.test(ch)) {
      parts.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  parts.push(current);
  return trim ? parts.map((p) => p.trim()).filter(Boolean) : parts;
}

/** Lower case, single spaces, no space around commas: how two spellings of one value compare equal. */
function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ',');
}

function selectorOf(decl: Declaration): string {
  return decl.parent?.type === 'rule' ? flatten((decl.parent as Rule).selector) : '';
}

function flatten(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

/** `@layer utilities › .rounded-full { border-radius: calc(infinity * 1px) }` */
function describe(decl: Declaration): string {
  const owners: string[] = [];
  for (let node: Node | undefined = decl.parent; node && node.type !== 'root'; node = node.parent) {
    if (node.type === 'rule') owners.unshift(flatten((node as Rule).selector));
    else if (node.type === 'atrule') {
      const { name, params } = node as AtRule;
      owners.unshift(params ? `@${name} ${flatten(params)}` : `@${name}`);
    }
  }
  const owner = owners.pop() ?? '';
  return [...owners, `${owner} { ${decl.prop}: ${decl.value}${decl.important ? ' !important' : ''} }`].join(' › ');
}
