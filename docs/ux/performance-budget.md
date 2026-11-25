# Performance budget

Why it matters here: Lebanon's median fixed broadband is about 13 Mbps and power cuts push people onto mobile data, where prepaid bundles cost **$1.29–$3.50 per GB** at the tiers most people buy (Alfa/Touch, 2025 pricing). Two of the Arabic reference sites failed to show any content within 6 s (GAIN Summit preloader, Ithra blank page). See [audience research](../research/audience.md).

## Budgets (per page, first visit, compressed transfer)

| Resource | Budget | Notes |
|---|---|---|
| HTML | ≤ 30 KB | Home is the largest page |
| CSS | ≤ 25 KB | One file, shared, cached across pages |
| JavaScript | ≤ 10 KB | Menu dialog, disclosure, days-left and next milestone. No framework runtime. |
| Fonts, Arabic page | ≤ 180 KB | Kufi (headings) + Naskh (body) Arabic subsets, + Inter Latin subset for digits and Latin fragments |
| Fonts, English/French page | ≤ 100 KB | Inter + Source Serif 4 Latin subsets |
| Images above the fold | 0 KB on Home | The hero is typographic; the seal and logo mark are inline SVG (the outlined logo SVGs in the kit are 150–170 KB each, so the site uses the 2.3 KB mark plus live text) |
| Images per page, total | ≤ 250 KB | Lazy-loaded, AVIF/WebP |
| **Total, Home** | **≤ 250 KB** | |
| Requests | ≤ 15 | All same-origin |
| Third-party requests | **0** | |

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

Lighthouse CI runs on every pull request against the built site with a `budget.json` holding the numbers above; a PR that breaks a budget fails. Re-measure on a real 360 px Android over a mobile-data connection before launch.
