// Writes src/styles/fonts.css from the installed Fontsource packages. Run it after a font package update.
// `--measure <folder>` instead prints the local fonts' widths for LOCAL_FONTS in scripts/lib/fonts-css.ts
// (run on Windows with C:/Windows/Fonts).
import { writeFileSync } from 'node:fs';
import { measureLocalFonts, renderFontsCss } from './lib/fonts-css.ts';

const [flag, folder] = process.argv.slice(2);
if (flag === '--measure') {
  if (!folder) throw new Error('usage: node scripts/build-fonts-css.ts --measure <fonts folder>');
  console.log(measureLocalFonts(folder));
} else {
  writeFileSync(new URL('../src/styles/fonts.css', import.meta.url), renderFontsCss());
}
