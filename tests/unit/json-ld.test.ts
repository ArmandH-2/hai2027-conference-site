// Threat model T5: JsonLd.astro writes this string with set:html, so no "<" may reach the page unescaped.
import { describe, expect, it } from 'vitest';
import { serializeJsonLd } from '../../src/lib/json-ld';

describe('serializeJsonLd', () => {
  const data = { name: 'A </script><script>alert(1)</script> <!-- title' };

  it('leaves no "<" in the output, so a string cannot close the script element', () => {
    const json = serializeJsonLd(data);
    expect(json).not.toContain('<');
    expect(json).toContain('\\u003c/script>');
  });

  it('still parses back to the same data', () => {
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });
});
