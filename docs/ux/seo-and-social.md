# SEO, Open Graph and share cards

Most visitors arrive from a link shared in WhatsApp groups, email or university social pages, then from Google searches for the conference title. The share preview is often the first impression, so it gets the same care as the page.

## Per-page metadata

| Tag | Rule |
|---|---|
| `<title>` | Inner pages: `{Page title} · HAI 2027` in English ("Call for papers · HAI 2027") and `{Page title} · مؤتمر الإنسانية في عصر الذكاء الاصطناعي` in Arabic ("دعوة للمشاركة · مؤتمر الإنسانية في عصر الذكاء الاصطناعي"). Home: the conference name + " · " + the university ("Humanity in the Age of Artificial Intelligence · Islamic University of Lebanon"; «مؤتمر الإنسانية في عصر الذكاء الاصطناعي · الجامعة الإسلامية في لبنان»). ≤ 65 characters where possible. |
| `meta description` | One sentence per page per language, ≤ 155 characters, written in the content file (not generated). |
| `link rel="canonical"` | Absolute URL on `iul.edu.lb/conferences/hai2027/…`. |
| `hreflang` | Every page lists `ar` (`/ar/…`), `en` (`/en/…`), and `x-default` (→ the Arabic page under `/ar/`). Call for papers also lists `fr` → `/fr/`. The root redirect page `/` has a canonical to `/ar/`, `noindex`, and no hreflang. |
| `meta robots` | `index, follow` on production; `noindex, nofollow` on any preview or temporary host ([ADR 0006](../architecture/adr/0006-hosting-and-deploy.md)). |
| `theme-color` | `#0F2A47` (navy) for mobile browser chrome. |

## Structured data

One JSON-LD block (schema.org `Event`, in the page language) on Home and Call for papers:

- `name`, `description`, `startDate: 2027-03-17`, `endDate: 2027-03-18`
- `eventAttendanceMode: MixedEventAttendanceMode` (in person + remote for researchers abroad), `eventStatus: EventScheduled`
- `location`: `Place` with name "Islamic University of Lebanon complex, Wardaniyeh Branch" and a `PostalAddress` (Lebanon)
- `organizer`: `CollegeOrUniversity` "Islamic University of Lebanon", url `https://iul.edu.lb`
- `isAccessibleForFree: true`, `inLanguage: ["ar","en","fr"]`

JSON-LD is a `<script type="application/ld+json">`: data, not code, so it is allowed under the CSP (`script-src` does not apply to non-JavaScript types).

## Open Graph and share cards

- `og:type website`, `og:title`, `og:description` from the page metadata; `og:locale ar_LB` (Arabic) / `en_US` (English) with `og:locale:alternate`.
- `og:image`: one card per language, 1200 × 630 PNG, ≤ 300 KB (WhatsApp drops larger images), absolute URL. `twitter:card summary_large_image`.
- Card design: navy background, the logo mark and the conference title in the language's display face (IBM Plex Sans Arabic / IBM Plex Sans), the venue and dates below. Gold appears only in the mark itself (no gold rule). Text kept inside the central 1000 × 500 safe area because WhatsApp and LinkedIn crop differently. No photo (it would shrink to noise at thumbnail size).
- Cards are drawn by `pnpm og-cards` (`scripts/og-cards.ts`) from one HTML template, in Chromium with the site's own WOFF2 faces, and committed as static PNGs in `public/og/` (no runtime image service). Chromium rather than an SVG rasterizer, because the Arabic title needs real text shaping. Rerun it when the title, the dates or the mark change. The French page uses the English card until it has its own.
- Before launch: check previews in WhatsApp (Android and iOS), LinkedIn Post Inspector, Facebook Sharing Debugger.

## Sitemap and robots

- `sitemap-index.xml` (pointing at `sitemap-0.xml`) with `xhtml:link` alternates for each language pair, generated at build by `@astrojs/sitemap`. It lists the Arabic and English pages and the French call; the root redirect is left out. French is not an i18n locale of the plugin (it would pair `/fr/` with the home pages), so `serialize` in `astro.config.mjs` gives the three call-for-papers pages their `fr` alternate.
- Because the site lives in a subfolder, `robots.txt` at `iul.edu.lb/robots.txt` belongs to the university, not us. Ask IUL IT (PRD O1) to add `Sitemap: https://iul.edu.lb/conferences/hai2027/sitemap-index.xml` to it, or submit the sitemap in IUL's Google Search Console.
- Link to the conference from the IUL homepage and news posts (the strongest ranking signal available to us).

## Favicons

From the logo kit: `favicon.ico` (16/32/48), SVG favicon, 180 px Apple touch icon, 192/512 px icons in a minimal web manifest (`public/manifest.webmanifest`: Arabic name, short name "HAI 2027", theme colour, `display: browser`). No service worker.
