// Threat model T5: `set:html` writes a string into the page unescaped, so it is allowed only where the string is
// raw SVG imported at build time (src/assets/brand/ or the pinned @tabler/icons package), or JSON-LD serialized with
// "<" escaped (JsonLd.astro). A new use needs a review, then a line here.
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { filesUsingSetHtml } from '../lib/set-html';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));
const FIXTURES = fileURLToPath(new URL('../fixtures', import.meta.url));

const ALLOWED = ['components/Icon.astro', 'components/JsonLd.astro', 'components/layout/SiteHeader.astro'];

describe('set:html', () => {
  it('appears only in the reviewed build-time SVG components', () => {
    expect(filesUsingSetHtml(SRC).filter((file) => !ALLOWED.includes(file))).toEqual([]);
  });

  it('keeps the allowlist honest: every listed file still uses it', () => {
    expect(filesUsingSetHtml(SRC)).toEqual([...ALLOWED].sort());
  });

  it('the check itself finds a use in a fixture', () => {
    expect(filesUsingSetHtml(FIXTURES)).toEqual(['bad-set-html.astro']);
  });
});
