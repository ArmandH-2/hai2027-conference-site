// Post-build guard: runs the dist rules on every built page and stylesheet, and fails the build on any violation.
import { readdirSync, readFileSync } from 'node:fs';
import { sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import astroConfig from '../astro.config.mjs';
import { ALLOWED_HOSTS } from '../src/config/links.ts';
import { checkCss } from './lib/css-rules.ts';
import { checkHtml, type Violation } from './lib/dist-rules.ts';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const files = readdirSync(dist, { recursive: true, encoding: 'utf8' })
  .map((file) => file.replaceAll(sep, '/'))
  .sort();
const pages = files.filter((file) => file.endsWith('.html'));
const stylesheets = files.filter((file) => file.endsWith('.css'));

// An empty or missing dist would otherwise pass silently; so would a build whose CSS moved out of view.
for (const [kind, list] of [['HTML pages', pages], ['stylesheets', stylesheets]] as const) {
  if (list.length === 0) {
    console.error(`check-dist: no ${kind} found in ${dist}`);
    process.exit(1);
  }
}

// The site's own canonical, share and sitemap URLs name its host, which IT may set to another one (SITE_ORIGIN,
// docs/runbooks/deploy.md), so the allowlist always includes it.
const allowed = [...new Set([...ALLOWED_HOSTS, new URL(astroConfig.site!).hostname])];

const byFile = new Map<string, Violation[]>();
for (const file of [...pages, ...stylesheets]) {
  const text = readFileSync(dist + file, 'utf8');
  const violations = file.endsWith('.css') ? checkCss(file, text) : checkHtml(file, text, allowed);
  if (violations.length > 0) byFile.set(file, violations);
}

const checked = `${pages.length} pages and ${stylesheets.length} stylesheet(s)`;
if (byFile.size > 0) {
  for (const [file, violations] of byFile) {
    console.error(`\n${file}`);
    for (const { rule, detail } of violations) console.error(`  [${rule}] ${detail}`);
  }
  const count = [...byFile.values()].reduce((sum, list) => sum + list.length, 0);
  console.error(`\ncheck-dist: ${count} violation(s) in ${byFile.size} of ${checked}`);
  process.exit(1);
}

console.log(`check-dist: ${checked} checked, no violations`);
