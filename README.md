# HAI 2027 conference website

Public website for the international peer-reviewed conference **Humanity in the Age of Artificial Intelligence: Transformations of Knowledge and Challenges of Responsibility** (الإنسانية في عصر الذكاء الاصطناعي: تحوّلات المعرفة وتحديات المسؤولية), Islamic University of Lebanon (IUL), 17–18 March 2027, Wardaniyeh Branch.

The site presents the conference and sends authors to the official submission system (Microsoft CMT). It has no backend, no login and no forms of its own, and it collects no personal data.

## Status

Eight pages are built in each of Arabic (`/ar/`) and English (`/en/`), 16 in all, plus the French call at `/fr/`: Home, the call for papers, Submit, key dates, program, committees, venue and contact. Keynote speakers, partners and registration pages return when the organizers supply their content (PRD D12). Also built: share cards, a sitemap with language alternates, a print stylesheet for the call, and a single-file fallback for WordPress while the `/conferences/hai2027/` folder does not exist yet ([ADR 0006](docs/architecture/adr/0006-hosting-and-deploy.md)). IUL IT deploys it: build and upload steps are in [`docs/runbooks/deploy.md`](docs/runbooks/deploy.md). Progress per milestone: the [implementation plan](docs/plans/2026-11-25-implementation-plan.md).

### Releases

A release is a tag `vX.Y.Z` on a reviewed commit of `main`, published as a GitHub release. Publishing it runs `.github/workflows/release.yml`, which rebuilds that commit and attaches `dist.zip` and `dist.zip.sha256`: the exact files to upload, and the hash to check them against on the server.

## Deploy

See [`docs/runbooks/deploy.md`](docs/runbooks/deploy.md): choose the address (`SITE_ORIGIN` and `SITE_BASE`, default `https://iul.edu.lb/conferences/hai2027/`), run `pnpm build`, upload the contents of `dist/`.

## Develop

Requirements: Node 24 and pnpm 10.34.6.

| Command | What it does |
|---|---|
| `pnpm install` | Installs the locked dependencies and the git hooks |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm build` | Type-checks, builds to `dist/` and runs the built-site guard |
| `pnpm build:single` | Builds the single-file fallback (ADR 0006) to `dist-single/`: `hai2027-ar.html`, `hai2027-en.html` and their `SHA256SUMS`, each checked by the built-site guard. Upload steps: `docs/runbooks/fallback-upload.md` |
| `pnpm e2e` | Browser tests in Chromium and WebKit against the built site over HTTPS (a throwaway certificate per run); run `pnpm build` and `pnpm build:single` first. On the first run, `pnpm exec playwright install chromium webkit` |
| `pnpm visual` | Compares every page at 360, 768, 1280 and 1920 px with the goldens in `tests/visual/goldens/`. The goldens only match on Linux: make and check them with the "Visual goldens" workflow (Actions, run by hand), which uploads new goldens as an artifact to review and commit |
| `pnpm og-cards` | Redraws the share cards in `public/og/` (1200 × 630). Run it when the title, the dates or the mark change, and commit the PNGs |
| `pnpm exec lhci autorun` | Lighthouse budgets against the built site; needs Chrome installed |
| `node scripts/build-fonts-css.ts` | Regenerates `src/styles/fonts.css` (web fonts and their fallback faces) after a font package update; a unit test fails until it is run |

The pre-commit hook runs gitleaks on staged changes when gitleaks is installed.

## Where things are

| Path | What it holds |
|---|---|
| [`docs/product/prd.md`](docs/product/prd.md) | Goals, audiences, success criteria, user flows per role, recorded decisions, open items |
| [`docs/ux/`](docs/ux/) | Sitemap and navigation, page-by-page specs, responsive rules, RTL and bidi rules, accessibility, performance budget, SEO and share cards, print styles |
| [`docs/design/design-system.md`](docs/design/design-system.md) | Brand foundations, colour, type, spacing, grid, radii, elevation, motion, icons, components, imagery |
| [`docs/design/anti-slop-rules.md`](docs/design/anti-slop-rules.md) | Binding rules against generic, AI-default design and copy; wins over the design system on conflict |
| [`docs/design/anti-slop-audit-2026-11-26.md`](docs/design/anti-slop-audit-2026-11-26.md) | Audit of the 25 Nov homepage mock against those rules (15 hits) and the open questions it raised |
| [`docs/architecture/overview.md`](docs/architecture/overview.md) | C4 context and containers, trust boundaries, data flow |
| [`docs/architecture/threat-model.md`](docs/architecture/threat-model.md) | Threats and mitigations for a static site that links to third-party submission systems |
| [`docs/architecture/adr/`](docs/architecture/adr/) | Architecture decision records |
| [`docs/research/`](docs/research/) | Conference site teardown (with screenshots) and audience research |

## Stack (decided, see ADRs)

- [Astro](https://astro.build) static build, Arabic at `/ar/`, English at `/en/`, French call for papers at `/fr/`, root `/` redirects to `/ar/` ([ADR 0001](docs/architecture/adr/0001-static-site-generator.md), [ADR 0002](docs/architecture/adr/0002-i18n-and-rtl.md))
- Tailwind CSS v4 on native HTML elements (no component library) + [Tabler Icons](https://tabler.io/icons) ([ADR 0003](docs/architecture/adr/0003-components-and-icons.md))
- Self-hosted fonts via Fontsource: IBM Plex Sans Arabic, Noto Naskh Arabic, IBM Plex Sans, IBM Plex Serif ([ADR 0004](docs/architecture/adr/0004-font-hosting.md))
- Content in typed files in the repo, edited by the web team ([ADR 0005](docs/architecture/adr/0005-content-editing.md))
- Deployed as static files in a folder of `iul.edu.lb`, `/conferences/hai2027/` unless built for another address ([ADR 0006](docs/architecture/adr/0006-hosting-and-deploy.md))

## Team

Built by [SyntropyHQ](https://syntropyhq.co) ([ArmandH-2](https://github.com/ArmandH-2)) for the conference web team. Content and approvals come from the conference's technical committee.
