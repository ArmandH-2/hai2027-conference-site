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

## Amendment, 2026-11-26: explicit `/ar/` prefix

Decision (approved by the owner on 26 Nov 2026): Arabic moves from the unprefixed root to `/ar/`, so every page lives under an explicit language prefix: `/conferences/hai2027/ar/…`, `/conferences/hai2027/en/…`, and `/conferences/hai2027/fr/` once the French text exists.

- **Why:** a symmetric URL scheme makes the language of every link obvious when it is shared, keeps both languages equal in the structure (Arabic is the default, not "the site" with English bolted on), and leaves room to add French as a full locale without moving anything.
- **The root `/`** is a static redirect page to `/ar/` (`meta refresh` with a canonical link, `noindex`, and a plain link for browsers that ignore the refresh). It works on any static host, under the same CSP, without server configuration. If IUL IT can set a server redirect (PRD O1), a 301 replaces the page.
- **Still no automatic language redirect**, for the reasons above plus Google's multilingual guidance. One exception: Arabic pages show a single dismissible plain link, "Read this page in English" (worded as an action under rulebook V21, 26 Nov 2026), only when the browser lists English before Arabic in `navigator.languages`. English pages show nothing. The dismissal is not remembered, because the site stores nothing in the browser.
- **hreflang:** `x-default` points to the Arabic page under `/ar/`.

Consequences: the route table and its tests change (`pagePath('ar', …)` gains `ar/`), the root page is generated on its own, and the built-site guard treats the root redirect page as a special case (canonical, `noindex`, no hreflang).

Update 2026-12-09: the site has no text that changes with a number (the days-left countdown is gone), so `src/lib/plural.ts` was deleted and the plurals bullet above is unused. Use `Intl.PluralRules` again if a count returns.
