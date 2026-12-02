// `pnpm build:single`: builds the single-file fallback (ADR 0006, PRD D10) into dist-single/: hai2027-ar.html and
// hai2027-en.html, each self-contained, checked by the built-site guard's single-file profile, with its size and
// SHA-256 printed and written to SHA256SUMS for the upload runbook (docs/runbooks/fallback-upload.md).
import { createHash } from 'node:crypto';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'astro';
import astroConfig from '../astro.config.mjs';
import { ALLOWED_HOSTS } from '../src/config/links.ts';
import { singleFileName } from '../src/config/single-file.ts';
import { checkHtml } from './lib/dist-rules.ts';
import { toSingleFile } from './lib/single-file.ts';

/** A ceiling well above today's files (about 400 KB): crossing it means something was inlined that should not be. */
const MAX_BYTES = 500 * 1024;

const root = fileURLToPath(new URL('../', import.meta.url));
const out = fileURLToPath(new URL('../dist-single/', import.meta.url));
const scratch = `${out}build/`;
const base = astroConfig.base ?? '/';

rmSync(out, { recursive: true, force: true });
process.env.SINGLE_FILE = '1';
await build({ root, logLevel: 'warn' });

const read = (urlPath: string) => {
  if (!urlPath.startsWith(base)) throw new Error(`single-file: ${urlPath} is outside the base ${base}`);
  return readFileSync(scratch + urlPath.slice(base.length));
};

const sums: string[] = [];
let failed = false;
try {
  for (const locale of ['ar', 'en'] as const) {
    const name = singleFileName(locale);
    writeFileSync(out + name, toSingleFile(readFileSync(scratch + name, 'utf8'), locale, read));

    // Checked as written to disk, the bytes that will be uploaded.
    const bytes = readFileSync(out + name);
    const violations = checkHtml(name, bytes.toString('utf8'), ALLOWED_HOSTS, 'single-file');
    for (const { rule, detail } of violations) console.error(`${name}  [${rule}] ${detail}`);
    if (bytes.length > MAX_BYTES) console.error(`${name}  is ${bytes.length} bytes, over the ${MAX_BYTES}-byte ceiling`);
    failed ||= violations.length > 0 || bytes.length > MAX_BYTES;

    const sha256 = createHash('sha256').update(bytes).digest('hex');
    sums.push(`${sha256}  ${name}`);
    console.log(`${name}  ${(bytes.length / 1024).toFixed(1)} KB  sha256 ${sha256}`);
  }
} catch (error) {
  failed = true;
  throw error;
} finally {
  rmSync(scratch, { recursive: true, force: true });
  // A failed build leaves no file that could be mistaken for one ready to upload.
  if (failed) for (const locale of ['ar', 'en'] as const) rmSync(out + singleFileName(locale), { force: true });
}
if (failed) process.exit(1);
writeFileSync(`${out}SHA256SUMS`, `${sums.join('\n')}\n`);
