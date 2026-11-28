/**
 * Serializes structured data for a <script type="application/ld+json"> block. JSON.stringify makes it valid JSON;
 * writing every "<" as the JSON escape \u003c keeps a "</script>" or "<!--" inside a string from ending the element
 * early, and JSON parsers read the escape back as "<". That escaping is what makes the set:html in JsonLd.astro safe
 * (threat model T5).
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}
