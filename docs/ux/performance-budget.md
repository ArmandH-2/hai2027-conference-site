# Performance budget

Why it matters here: Lebanon's median fixed broadband is about 13 Mbps and power cuts push people onto mobile data, where prepaid bundles cost **$1.29–$3.50 per GB** at the tiers most people buy (Alfa/Touch, 2025 pricing). Two of the Arabic reference sites failed to show any content within 6 s (GAIN Summit preloader, Ithra blank page). See [audience research](../research/audience.md).

## Budgets (per page, first visit, compressed transfer)

| Resource | Budget | Notes |
|---|---|---|
| HTML | ≤ 30 KB | Home is the largest page |
| CSS | ≤ 25 KB | One file, shared, cached across pages |
| JavaScript | ≤ 10 KB | Menu dialog, disclosure, days-left and next milestone. No framework runtime. |
| Fonts, Arabic page | ≤ 240 KB | IBM Plex Sans Arabic 600 + 700 (headings) and Noto Naskh Arabic variable (body), Arabic subsets, + IBM Plex Sans Latin for digits and Latin fragments (measured worst case ≈ 230 KB) |
| Fonts, English/French page | ≤ 120 KB | IBM Plex Sans + IBM Plex Serif Latin subsets (measured 106.7 KB). The English call for papers also carries the Arabic verse in Naskh and uses the 240 KB budget. |
| Images above the fold | 0 KB on Home, except the IUL seal | The hero is typographic. The logo mark is inline SVG (the outlined logo SVGs in the kit are 150–170 KB each, so the site uses the 2.3 KB mark plus live text). The one exception is the seal: a raster JPEG (43,568 bytes today, `artifacts/brand/iul-seal-white-bg.jpg`; optimised when building), counted inside the Home total until IUL supplies a vector (PRD O3) |
| Images per page, total | ≤ 250 KB | Lazy-loaded, AVIF/WebP |
| **Total, Home** | **≤ 300 KB** | |
| Requests | ≤ 15 | All same-origin |
| Third-party requests | **0** | |

The font and Home budgets were raised on 25 and 26 Nov 2026 (from 180, 100 and 250 KB) to keep the approved typography; [issue #1](https://github.com/ArmandH-2/hai2027-conference-site/issues/1) tracks the leaner fallback and when to switch.

## Metrics (Lighthouse mobile, "Slow 4G", Moto G Power profile)

| Metric | Target |
|---|---|
| Largest Contentful Paint | ≤ 2.5 s |
| Cumulative Layout Shift | ≤ 0.05 |
| Interaction to Next Paint | ≤ 200 ms |
| Total Blocking Time | ≤ 100 ms |
| Lighthouse Performance / Accessibility / Best Practices / SEO | ≥ 95 / 100 / 100 / 100 |

## How we stay inside it

- Static HTML, zero client framework ([ADR 0001](../architecture/adr/0001-static-site-generator.md)).
- Fonts: self-hosted WOFF2, subset by `unicode-range` (an English page never downloads Arabic fonts), `font-display: swap`, preload only the Arabic body face on Arabic pages and the Latin body face on Latin pages, metric-adjusted fallbacks (`size-adjust`) to avoid layout shift. If a measured Arabic variable font exceeds the budget, ship static 400 and 700 cuts only ([ADR 0004](../architecture/adr/0004-font-hosting.md)).
- No preloader, no carousel, no video, no map embed, no animation library.
- Images through Astro's image pipeline (`<Picture>`), sized and lazy.
- Long cache headers on hashed assets if IUL IT can set them; HTML revalidates.

## Enforcement

Lighthouse CI runs on every pull request against the built site, served by `pnpm preview`. The numbers above are asserted in `lighthouserc.cjs` with `assertMatrix`: `resource-summary` size and count assertions per URL pattern (Lighthouse 13 has no budget-file audit, so a separate budget file would not be enforced). The assertions cover JavaScript, CSS, HTML (30 KB) and images (250 KB) on every page, fonts by locale (240 KB on Arabic pages and the English call for papers, 120 KB on other English pages), the Home total (300 KB), at most 15 requests and no third-party requests. They run on Home, call for papers and Submit in both locales, alongside the score and metric thresholds in the table above. A pull request that breaks one fails the `lighthouse` job. Re-measure on a real 360 px Android over a mobile-data connection before launch.
