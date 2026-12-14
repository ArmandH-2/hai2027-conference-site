# ADR 0004: Self-hosted fonts

- Status: Accepted; amended 2026-11-26 (families and budgets) and 2026-11-27 (how the fonts ship, no preload), see the amendments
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

## Amendment, 2026-11-27: how the fonts ship, and no preload

1. **`@font-face` in the bundled stylesheet, not Astro's `<Font>` component.** `src/styles/fonts.css` declares the seven faces above (and no others), each with its package's `unicode-range` and `font-display: swap`. Its `url()`s point at the Fontsource files, so Vite fingerprints them and serves them from the site's own origin. `<Font>` writes an inline `<style>` and its preloads into `<head>` before Astro's CSP meta, where a meta policy does not reach them (threat model T5).
2. **No preload.** Checked in Chrome 158, headless and headed: a `<link rel="preload" as="font">` placed before a meta CSP of `font-src 'none'` was still fetched, while the same link after the meta was blocked. Astro writes its CSP meta last in `<head>`, so any preload in the layout would bypass the policy. The built-site guard keeps rejecting it (rule `csp-order`). The cost is small: the fonts are found once the stylesheet is parsed, and `font-display: swap` paints text in the fallback face meanwhile.
3. **Metric-matched fallback faces.** Each face is followed by a fallback face over a local font: Arial or Arial Bold for the sans faces, Times New Roman (bold, italic) for the serif ones, bold from weight 600. `size-adjust` scales the local font to the web font's average advance width, and `ascent-override`, `descent-override` and `line-gap-override` give it the web font's vertical metrics: Capsize's method, as Astro's font fallbacks use it. The averages are taken over sample sentences in each script, from the font files themselves with `fontkitten`; the local fonts' averages were measured once from Windows 11's files and are constants in the generator. `scripts/build-fonts-css.ts` writes `fonts.css`, and a unit test fails while the committed file differs from what the installed packages produce. Two limits: fontkitten cannot read a non-default weight from a WOFF2 variable font, so Plex Sans 600–700 takes its widths from Plex Sans Arabic's static Latin 700 cut (the same Latin design) and Naskh is measured at 400 only; and fontkitten does not shape Arabic, so Arabic is averaged over isolated letter forms. Rendered in Chrome on Windows, the fallback's line width is within 1 % of the web font's for the Latin faces at the weights the design uses (2.7 % for Plex Sans 500), +3 % for Plex Sans Arabic, −1.8 % for Naskh 400 and −4.1 % for Naskh 600; the unadjusted generic families were off by up to 15.5 %. Android has neither Arial nor Times New Roman, so there `local()` fails and the generic family shows unadjusted.
4. **Measured sizes.** Sizes in KiB (1,024 bytes), as Lighthouse and `lighthouserc.cjs` count them; the 2026-11-26 table above is in kB (1,000 bytes).

| Page | Worst case: every file of the page's script | Measured in the milestone 2 Lighthouse run, 27 Nov 2026 (fonts transferred) | Budget |
|---|---|---|---|
| Arabic | 224.3 KiB (Plex Sans Arabic 600: 44.6, 700: 43.2, Noto Naskh Arabic: 91.8, Plex Sans: 44.6) | 225.6 KiB | 240 KiB |
| English / French | 104.2 KiB (Plex Sans: 44.6, Plex Serif 400: 19.1, 600: 20.0, italic 400: 20.4) | 64.4 KiB (Plex Sans, Plex Serif 400) | 120 KiB |
| English call for papers (with the Arabic verse in Naskh) | 196.0 KiB | 64.4 KiB (the verse is not on the page yet) | 240 KiB |

## Amendment, 2026-11-28: a Naskh preload in the body, and a bold Naskh fallback

1. **Preload the Naskh file on Arabic pages, at the start of `<body>`.** The 27 Nov finding stands for `<head>`: Astro writes its CSP meta last there, so a preload before it escapes the policy. A `<link rel="preload">` in the body comes after the meta, so the policy governs it, and `csp-order` still passes. `BaseLayout.astro` emits it only when `locale === 'ar'`, with the same fingerprinted URL the stylesheet uses (`?url` import), so the file is fetched once. Naskh is the Arabic reading face and the largest file, so it is the one worth starting early. English pages carry no preload. It shortens the swap window; it does not remove the swap, which is why the next item matters.
2. **A bold fallback for Naskh.** The Home hero's status line is Naskh 600. Its fallback was Times New Roman scaled from 400 averages, 7 % narrower than Naskh 600 in Chrome, so the line wrapped one row fewer until the font arrived and the hero shifted by 29 px (mobile CLS 0.017, 0.058 on the CI runner, over the 0.05 budget). `scripts/lib/fonts-css.ts` now gives Naskh a second fallback for weights 600–700 over Times New Roman Bold, scaled by a width ratio measured in Chrome on Arabic sample text (110.57 %); `widthScale` records the correction because fontkitten cannot read Naskh at 600. Rendered, mobile CLS on the Arabic Home is 0.
3. **Linux fallbacks for the Latin faces.** The fallback faces name Arial and Times New Roman, which the Linux CI runner lacks, so there the generic family showed unadjusted and shifted more than on Windows (0.058 on CI against 0.017 locally). The Latin fallback faces now also list Liberation Sans and Liberation Serif, which are metric-compatible with them and ship with Chrome's Linux packages. The Arabic faces do not: Liberation has no Arabic glyphs, so scaling it would size the wrong font. Arabic on Linux therefore still falls back unadjusted, which is why the Naskh preload (item 1) matters most there.

Update 2026-12-09: the Arabic verse was removed from the English call for papers (PRD D11, D12), so the third row of the budget table no longer applies. The English call now loads only the Latin fonts, and no English page loads an Arabic font.

## Amendment, 2026-12-14: preload the Latin sans on Arabic pages too

Arabic pages set their digits, the email address and the language links in IBM Plex Sans Latin (the second family in both Arabic stacks), so they always download that file, but only once the stylesheet has been parsed. When the Arabic call's lead line changed to the official venue wording ("مجمّع الوردانيّة"), its digits ("17–18", "2027", "20") were drawn in the fallback first and the line wrapped differently once Plex Sans arrived: mobile CLS 0.127 on the Arabic call (budget 0.05), measured with Lighthouse locally and on CI. `BaseLayout.astro` now also preloads `ibm-plex-sans-latin-wght-normal.woff2` on Arabic pages, in the body after the CSP meta like the Naskh preload and with the same fingerprinted `?url` import, so the file is still fetched once. Measured CLS on the Arabic call: 0. It costs no extra bytes, only an earlier request, and English pages are unchanged.
