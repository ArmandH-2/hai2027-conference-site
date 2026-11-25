# ADR 0004: Self-hosted fonts

- Status: Accepted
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
