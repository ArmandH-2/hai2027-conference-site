// `pnpm og-cards`: draws the share cards (docs/ux/seo-and-social.md) to public/og/hai2027-{ar,en}.png, 1200 × 630.
// Run it again when the title, the dates or the mark change, and commit the two PNGs.
//
// Chromium draws the card, not an SVG rasterizer: the Arabic title needs real text shaping and the site's own WOFF2
// faces, which librsvg (sharp's SVG renderer) cannot load. sharp then encodes the screenshot as a palette PNG, which
// keeps a flat navy card far under WhatsApp's 300 KB limit.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { milestones } from '../src/config/dates.ts';
import { ar } from '../src/i18n/ar.ts';
import { en } from '../src/i18n/en.ts';
import { formatDateRange } from '../src/lib/dates.ts';

export const CARD = { width: 1200, height: 630 } as const;

const require = createRequire(import.meta.url);
const fontUri = (file: string) =>
  `data:font/woff2;base64,${readFileSync(require.resolve(file)).toString('base64')}`;

/** The display faces (design-system §3); Plex Sans also draws the Western digits on the Arabic card. */
const FACES = `
@font-face { font-family: "IBM Plex Sans Arabic"; font-weight: 600;
  src: url(${fontUri('@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2')}); }
@font-face { font-family: "IBM Plex Sans Arabic"; font-weight: 700;
  src: url(${fontUri('@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2')}); }
@font-face { font-family: "IBM Plex Sans"; font-weight: 100 700;
  src: url(${fontUri('@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2')}); }`;

/** The logo kit's white-ink mark, unmodified: gold appears only inside it. */
const MARK = readFileSync(new URL('../src/assets/brand/hai2027-mark-white.svg', import.meta.url), 'utf8');

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function card(locale: 'ar' | 'en'): string {
  const ui = locale === 'ar' ? ar : en;
  const dates = formatDateRange(locale, milestones.conferenceStart, milestones.conferenceEnd);
  // Text stays inside the central 1000 × 500 area, which WhatsApp and LinkedIn both keep when they crop.
  return `<!doctype html><html lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>
${FACES}
html, body { margin: 0; }
body { width: ${CARD.width}px; height: ${CARD.height}px; box-sizing: border-box; padding: 65px 100px;
  background: #0F2A47; color: #FFFFFF; font-family: "IBM Plex Sans Arabic", "IBM Plex Sans", sans-serif;
  display: flex; flex-direction: column; }
.mark svg { display: block; width: auto; height: 112px; }
h1 { margin: 44px 0 0; font-size: ${locale === 'ar' ? 66 : 58}px; line-height: 1.2; font-weight: 700; }
p { margin: 0; }
.subtitle { margin-top: 16px; font-size: ${locale === 'ar' ? 36 : 32}px; line-height: 1.3; font-weight: 600; }
.place { margin-top: auto; font-size: 28px; line-height: 1.3; font-weight: 600; text-wrap: balance; }
</style></head><body>
<div class="mark">${MARK}</div>
<h1>${escape(ui.brand.title)}</h1>
<p class="subtitle">${escape(ui.brand.subtitle)}</p>
<p class="place">${escape(ui.footer.aboutPlace.replace('{dates}', dates))}</p>
</body></html>`;
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: CARD, deviceScaleFactor: 1 });
  for (const locale of ['ar', 'en'] as const) {
    await page.setContent(card(locale));
    await page.evaluate(() => document.fonts.ready);
    const png = await sharp(await page.screenshot({ type: 'png' }))
      .png({ palette: true, colours: 64, compressionLevel: 9 })
      .toBuffer();
    const out = new URL(`../public/og/hai2027-${locale}.png`, import.meta.url);
    writeFileSync(out, png);
    console.log(`public/og/hai2027-${locale}.png  ${(png.length / 1024).toFixed(1)} KB`);
  }
} finally {
  await browser.close();
}
