// Builds src/styles/fonts.css (design-system §3, ADR 0004). For every self-hosted face it writes the
// @font-face rule and a metric-matched fallback face: a local system font scaled with size-adjust and given
// the web font's ascent, descent and line gap, so text keeps its size and line breaks when the web font
// swaps in (performance budget: CLS ≤ 0.05). scripts/build-fonts-css.ts writes the file;
// tests/unit/fonts-css.test.ts fails while the committed file differs from what this module produces.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { create, type Font } from 'fontkitten';

type Subset = 'arabic' | 'latin';

interface LocalFont {
  /** The Windows file it was measured from. */
  file: string;
  /** Full name and PostScript name, the two names `local()` matches. */
  names: readonly [string, string];
  /** Metric-compatible Linux font, which has the same Latin widths but no Arabic glyphs, so Latin faces only. */
  linuxNames: readonly string[];
  /** Average advance width of the sample text, in em, counting only the subset's characters. */
  width: Record<Subset, number>;
}

interface Fallback {
  local: LocalFont;
  /** Weight range this fallback covers when it is narrower than the face's. */
  weight?: string;
  /** A file to take advance widths from instead of the face's own; see the IBM Plex Sans entry. */
  widthsFrom?: string;
  /** Multiplies the measured size-adjust, for a weight whose widths no tool here can read; see the Naskh entry. */
  widthScale?: number;
}

interface Face {
  family: string;
  /** `<package>/files/<file>.woff2`, resolved through the package's exports. */
  file: string;
  subset: Subset;
  weight: string;
  style: 'normal' | 'italic';
  fallbacks: readonly Fallback[];
}

/**
 * Text the widths are averaged over: ordinary sentences, so each letter counts as often as it does in prose.
 * Only characters inside a face's unicode-range count: on an Arabic page the space between words is drawn by
 * IBM Plex Sans, not by the Arabic face. fontkitten does not shape Arabic, so letters are measured in their
 * isolated forms, in the web font and the local font alike; the ratio between the two is what matters.
 */
const SAMPLE: Record<Subset, string> = {
  arabic:
    'يدعو المؤتمر الباحثين إلى تقديم أوراق أصيلة في العلوم الإنسانية والذكاء الاصطناعي، بالعربية أو الإنجليزية أو الفرنسية، وتخضع كل ورقة لتحكيم مزدوج.',
  latin:
    'The conference invites original papers on the humanities and artificial intelligence, in Arabic, English or French. Chaque proposition est évaluée par deux relecteurs.',
};

/**
 * Windows 11's Arial and Times New Roman (both carry Arabic glyphs), measured with
 * `node scripts/build-fonts-css.ts --measure C:/Windows/Fonts`. They are constants because CI runs on Linux,
 * which has neither font. macOS has the same Latin designs. Android has neither: `local()` fails there, so the
 * fallback face is skipped and the generic family shows unadjusted, as it would without these faces.
 */
const LOCAL_FONTS = {
  arial: { file: 'arial.ttf', names: ['Arial', 'ArialMT'], linuxNames: ['Liberation Sans'], width: { arabic: 0.4786, latin: 0.4344 } },
  arialBold: { file: 'arialbd.ttf', names: ['Arial Bold', 'Arial-BoldMT'], linuxNames: ['Liberation Sans Bold'], width: { arabic: 0.4731, latin: 0.4695 } },
  times: { file: 'times.ttf', names: ['Times New Roman', 'TimesNewRomanPSMT'], linuxNames: ['Liberation Serif'], width: { arabic: 0.4786, latin: 0.3951 } },
  timesBold: { file: 'timesbd.ttf', names: ['Times New Roman Bold', 'TimesNewRomanPS-BoldMT'], linuxNames: ['Liberation Serif Bold'], width: { arabic: 0.4731, latin: 0.4211 } },
  timesItalic: { file: 'timesi.ttf', names: ['Times New Roman Italic', 'TimesNewRomanPS-ItalicMT'], linuxNames: ['Liberation Serif Italic'], width: { arabic: 0.7778, latin: 0.3995 } },
} satisfies Record<string, LocalFont>;

const PLEX_SANS_ARABIC = '@fontsource/ibm-plex-sans-arabic';
const { arial, arialBold, times, timesBold, timesItalic } = LOCAL_FONTS;

/**
 * The faces design-system §3 uses, and nothing else. Weights of 600 and up fall back to the bold local font,
 * which is closer in colour and width than a regular one.
 */
const FACES: readonly Face[] = [
  {
    family: 'IBM Plex Sans Arabic',
    file: `${PLEX_SANS_ARABIC}/files/ibm-plex-sans-arabic-arabic-600-normal.woff2`,
    subset: 'arabic',
    weight: '600',
    style: 'normal',
    fallbacks: [{ local: arialBold }],
  },
  {
    family: 'IBM Plex Sans Arabic',
    file: `${PLEX_SANS_ARABIC}/files/ibm-plex-sans-arabic-arabic-700-normal.woff2`,
    subset: 'arabic',
    weight: '700',
    style: 'normal',
    fallbacks: [{ local: arialBold }],
  },
  {
    family: 'Noto Naskh Arabic',
    file: '@fontsource-variable/noto-naskh-arabic/files/noto-naskh-arabic-arabic-wght-normal.woff2',
    subset: 'arabic',
    weight: '400 700',
    style: 'normal',
    // fontkitten cannot read a weight other than 400 from a WOFF2 variable font, so the 600 lead text and
    // status lines take the bold local font scaled by a width ratio measured in Chrome on Arabic sample text
    // (Naskh 600 over Times New Roman 700: 1.1057, against 1.1039 from the 400 averages). Without it the
    // fallback was 7 % narrower and the Home hero's status line wrapped differently once Naskh arrived.
    fallbacks: [
      { weight: '400 500', local: times },
      { weight: '600 700', local: timesBold, widthScale: 1.0016 },
    ],
  },
  {
    family: 'IBM Plex Sans',
    file: '@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2',
    subset: 'latin',
    weight: '100 700',
    style: 'normal',
    fallbacks: [
      { weight: '100 500', local: arial },
      // Latin headings are bold. fontkitten cannot read a weight other than the default (400) from a WOFF2
      // variable font, but Plex Sans Arabic's Latin letters are IBM Plex Sans (identical advance widths at 400),
      // so its static 700 cut gives the bold widths. Ascent and descent still come from the face's own file.
      { weight: '600 700', local: arialBold, widthsFrom: `${PLEX_SANS_ARABIC}/files/ibm-plex-sans-arabic-latin-700-normal.woff2` },
    ],
  },
  {
    family: 'IBM Plex Serif',
    file: '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-400-normal.woff2',
    subset: 'latin',
    weight: '400',
    style: 'normal',
    fallbacks: [{ local: times }],
  },
  {
    family: 'IBM Plex Serif',
    file: '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-600-normal.woff2',
    subset: 'latin',
    weight: '600',
    style: 'normal',
    fallbacks: [{ local: timesBold }],
  },
  {
    family: 'IBM Plex Serif',
    file: '@fontsource/ibm-plex-serif/files/ibm-plex-serif-latin-400-italic.woff2',
    subset: 'latin',
    weight: '400',
    style: 'italic',
    fallbacks: [{ local: timesItalic }],
  },
];

/** The family name a page's font stack lists right after the web font's (tokens.css). */
const fallbackFamily = (family: string) => `${family} fallback`;

const require = createRequire(import.meta.url);
const packageOf = (file: string) => file.split('/files/')[0] ?? file;

/** The subset's unicode-range from the package's unicode.json, the data its own CSS is generated from. */
function unicodeRange(face: Face): string {
  const ranges = require(`${packageOf(face.file)}/unicode.json`) as Record<string, string>;
  const range = ranges[face.subset];
  if (!range) throw new Error(`${face.file}: no ${face.subset} subset in unicode.json`);
  return range;
}

function inRange(range: string): (codePoint: number) => boolean {
  const spans = range.split(',').map((part) => {
    const match = /^U\+([0-9A-F]+)(?:-([0-9A-F]+))?$/i.exec(part.trim());
    if (!match?.[1]) throw new Error(`unicode-range part not understood: ${part}`);
    const start = Number.parseInt(match[1], 16);
    return [start, match[2] ? Number.parseInt(match[2], 16) : start] as const;
  });
  return (codePoint) => spans.some(([start, end]) => codePoint >= start && codePoint <= end);
}

/** Average advance width, in em, of the sample's characters that fall inside `range`. */
function averageWidth(font: Font, subset: Subset, range: string): number {
  const covered = inRange(range);
  const text = [...SAMPLE[subset]].filter((char) => covered(char.codePointAt(0) ?? 0)).join('');
  const glyphs = font.glyphsForString(text);
  const total = glyphs.reduce((sum, glyph) => sum + glyph.advanceWidth, 0);
  return total / glyphs.length / font.unitsPerEm;
}

const openFont = (path: string) => create(readFileSync(path)) as Font;
const percent = (value: number) => `${(value * 100).toFixed(2)}%`;

function fontFace(descriptors: Record<string, string>): string {
  const lines = Object.entries(descriptors).map(([name, value]) => `  ${name}: ${value};`);
  return `@font-face {\n${lines.join('\n')}\n}\n`;
}

function faceRules(face: Face): string {
  const range = unicodeRange(face);
  const font = openFont(require.resolve(face.file));
  const rules = [
    fontFace({
      'font-family': `"${face.family}"`,
      'font-style': face.style,
      'font-weight': face.weight,
      'font-display': 'swap',
      // A bare package path: Vite resolves it, fingerprints the file and serves it from the site's own origin.
      src: `url("${face.file}") format("woff2")`,
      'unicode-range': range,
    }),
  ];
  for (const fallback of face.fallbacks) {
    const widthFont = fallback.widthsFrom ? openFont(require.resolve(fallback.widthsFrom)) : font;
    // Capsize's method, as Astro's font fallbacks use it: scale the local font to the web font's average width,
    // then express the web font's vertical metrics in that scaled em.
    const sizeAdjust =
      (averageWidth(widthFont, face.subset, range) / fallback.local.width[face.subset]) * (fallback.widthScale ?? 1);
    const em = font.unitsPerEm * sizeAdjust;
    rules.push(
      fontFace({
        'font-family': `"${fallbackFamily(face.family)}"`,
        'font-style': face.style,
        'font-weight': fallback.weight ?? face.weight,
        src: [...fallback.local.names, ...(face.subset === 'latin' ? fallback.local.linuxNames : [])].map((name) => `local("${name}")`).join(', '),
        'size-adjust': percent(sizeAdjust),
        'ascent-override': percent(font.ascent / em),
        'descent-override': percent(Math.abs(font.descent) / em),
        'line-gap-override': percent(font.lineGap / em),
        'unicode-range': range,
      }),
    );
  }
  return rules.join('\n');
}

/** The full text of src/styles/fonts.css. */
export function renderFontsCss(): string {
  const header =
    '/* Generated by scripts/build-fonts-css.ts from the Fontsource packages; do not edit by hand.\n' +
    '   Each web font is followed by its metric-matched fallback face (design-system §3, ADR 0004). */\n';
  return [header, ...FACES.map(faceRules)].join('\n');
}

/** Measures the local fonts from a folder holding their files, giving LOCAL_FONTS' entries. */
export function measureLocalFonts(folder: string): Record<string, LocalFont> {
  const ranges = Object.fromEntries(FACES.map((face) => [face.subset, unicodeRange(face)])) as Record<Subset, string>;
  return Object.fromEntries(
    Object.entries(LOCAL_FONTS).map(([key, { file, linuxNames }]) => {
      const font = openFont(`${folder}/${file}`);
      const round = (subset: Subset) => Number(averageWidth(font, subset, ranges[subset]).toFixed(4));
      const names = [font.fullName, font.postscriptName] as const;
      return [key, { file, names, linuxNames, width: { arabic: round('arabic'), latin: round('latin') } }];
    }),
  );
}
