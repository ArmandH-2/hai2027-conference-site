# ADR 0004: Self-hosted fonts

- Status: Accepted; amended 2026-11-26 (families and budgets, see the amendment)
- Date: 2026-11-25

## Context

The design uses four families: Noto Kufi Arabic and Inter (display, from the logo), Noto Naskh Arabic and Source Serif 4 (reading). See [design-system.md §3](../../design/design-system.md). Arabic fonts are large (many glyphs and ligatures). The site must make zero third-party requests (privacy, CSP, performance) and stay within a 180 KB font budget on Arabic pages.

## Options

1. **Google Fonts CDN.** Easy, automatic subsetting. But every visit sends the visitor's IP address to Google (in January 2022 the Munich Regional Court ordered a site to pay damages for exactly this), needs third-party origins in the CSP, adds DNS and TLS round trips on slow connections, and creates a runtime dependency we don't control.
2. **Self-hosted via Fontsource packages.** Same open-source files, installed through npm, served from our own origin, pre-split by `unicode-range` subsets (Arabic, Latin, Latin-ext).
3. **System fonts only.** Zero bytes, but Arabic system fonts vary wildly (Tahoma, Segoe UI, Geeza, Noto on Android) and none matches the logo.

## Decision

Option 2: Fontsource, WOFF2 only, `font-display: swap`.

- Arabic pages: Noto Kufi Arabic (600, 700) + Noto Naskh Arabic (400, 600) Arabic subsets, Inter Latin subset (digits and Latin fragments).
- Latin pages: Inter (500–700) + Source Serif 4 (400, 600, italic 400) Latin and Latin-ext subsets (French accents).
- Variable fonts where the file is smaller than the static cuts we need; otherwise static cuts. Measured in CI against the budget.
- Preload only the reading face of the page's script; metric-matched fallbacks (`size-adjust`, `ascent-override`) to prevent layout shift.

## Consequences

- No IP leakage, CSP stays `font-src 'self'`, fonts are cached with the site.
- Font updates arrive through Dependabot like any dependency.
- If a font change pushes past 180 KB, CI fails and we drop a weight (e.g. Kufi 600) before anything else.

## Amendment, 2026-11-26: IBM Plex and raised budgets

Two decisions changed the families and the numbers above; the hosting decision (Fontsource, self-hosted WOFF2, `font-display: swap`, no third-party requests) is unchanged.

1. **Budgets raised (25 Nov 2026).** The original set measured about 210 KB on Arabic pages against a 180 KB budget. The owner chose to keep the approved typography and raise the budgets to 240 KB (Arabic pages), 120 KB (Latin pages) and 300 KB for the whole Home page. [Issue #1](https://github.com/ArmandH-2/hai2027-conference-site/issues/1) records the leaner fallback and when to switch.
2. **Families changed (26 Nov 2026).** Under the anti-slop rulebook every family needs a reason beyond "it's common", and Inter's only reason was the logo lettering, which the site barely shows. The owner delegated the choice; IBM Plex was chosen because Plex Sans Arabic was drawn alongside Plex Sans, so both scripts share one design system, and Plex Serif gives Latin pages a reading face from the same family.

Families now, measured from Fontsource 5.3 WOFF2 files:

| Page | Files | Size |
|---|---|---|
| Arabic | IBM Plex Sans Arabic 600 + 700 (Arabic subset), Noto Naskh Arabic variable (Arabic subset), IBM Plex Sans variable (Latin: digits and Latin fragments) | ≈ 230 KB worst case |
| English / French | IBM Plex Sans variable (Latin), IBM Plex Serif 400, 600, italic 400 (Latin; French accents are in the Latin subset) | 106.7 KB |

The rule in the Consequences above now reads: if a font change pushes a page past its budget, CI fails and we drop a weight before anything else.
