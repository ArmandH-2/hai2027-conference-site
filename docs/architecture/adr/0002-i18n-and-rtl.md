# ADR 0002: Internationalization and RTL

- Status: Accepted
- Date: 2026-11-25

## Context

Arabic is the main language (most participants are Arabic-literature and law academics). English is needed for international authors and partners. Papers are also accepted in French; the organizers left a French site open. Arabic is right-to-left; English and French are left-to-right. The v4 draft kept both languages in one HTML file and toggled visibility with JavaScript, which doubles page weight, breaks search indexing per language and shares one `<html lang>`.

## Options

1. **One page, both languages, JS toggle** (v4). Simple but heavy, bad for SEO and screen readers, every visitor downloads both languages.
2. **Separate pages per locale with Astro's i18n routing**, Arabic default without prefix, English under `/en/`. Each page has its own `lang`, `dir`, title, metadata, hreflang.
3. **Separate builds per language** (two sites). Duplicated configuration and deploys.
4. **Full French locale now.** Triples every content change; the team cannot verify French quality.

## Decision

Option 2. Locales `ar` (default, no prefix) and `en`. French is a single standalone page at `/fr/` (the call for papers), not a locale with full routing; it can be promoted to a full locale later by adding `fr` to the locale list and translating the content files.

- UI strings in one file per locale (`src/i18n/ar.ts`, `en.ts`), typed so a missing key fails the type check.
- Page content in content collections with one entry per locale, same slug.
- Direction set once on `<html>`; CSS uses logical properties only (rules in [rtl-and-bidi.md](../../ux/rtl-and-bidi.md)).
- Dates stored as ISO strings and formatted per locale at build time; Arabic uses Levantine + standard month names; Western digits in all locales.
- Plurals through `Intl.PluralRules`, one string per plural category.
- English slugs for all locales (readable when shared).
- No automatic language redirect.

## Consequences

- Every page exists twice; the type system and schemas keep them in step.
- French readers get a complete call for papers but navigation in Arabic/English elsewhere; acceptable because submission happens on the Microsoft form.
- Adding French later costs translation, not engineering.
