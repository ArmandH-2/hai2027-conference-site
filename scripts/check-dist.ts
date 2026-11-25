// Post-build guard: runs the dist rules on every built page and fails the build on any violation.
import { readdirSync, readFileSync } from 'node:fs';
import { sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALLOWED_HOSTS } from '../src/config/links.ts';
import { checkHtml, type Violation } from './lib/dist-rules.ts';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const pages = readdirSync(dist, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.html'))
  .map((file) => file.replaceAll(sep, '/'))
  .sort();

// An empty or missing dist would otherwise pass silently.
if (pages.length === 0) {
  console.error(`check-dist: no HTML pages found in ${dist}`);
  process.exit(1);
}

const byFile = new Map<string, Violation[]>();
for (const file of pages) {
  const violations = checkHtml(file, readFileSync(dist + file, 'utf8'), ALLOWED_HOSTS);
  if (violations.length > 0) byFile.set(file, violations);
}

if (byFile.size > 0) {
  for (const [file, violations] of byFile) {
    console.error(`\n${file}`);
    for (const { rule, detail } of violations) console.error(`  [${rule}] ${detail}`);
  }
  const count = [...byFile.values()].reduce((sum, list) => sum + list.length, 0);
  console.error(`\ncheck-dist: ${count} violation(s) in ${byFile.size} of ${pages.length} pages`);
  process.exit(1);
}

console.log(`check-dist: ${pages.length} pages checked, no violations`);
