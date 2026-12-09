# ADR 0007: Verification and quality tooling

- Status: Accepted
- Date: 2026-11-25

## Context

The PRD's success criteria and the UX docs set checkable targets: zero axe violations in right-to-left and left-to-right layouts, Lighthouse budgets (Home ≤ 300 KB, JavaScript ≤ 10 KB, Arabic fonts ≤ 240 KB), every external link on a hostname allowlist, no inline code outside the Content Security Policy (CSP), and no third-party requests. The date and plural logic has edge cases (time zones, Arabic plural categories) that are easy to break silently. Each guarantee needs a tool that fails the build or the pull request, otherwise it decays.

## Decision

| Concern | Tool | Where it runs |
|---|---|---|
| Static analysis of our JavaScript/TypeScript | **CodeQL** (default queries) | CI |
| Unit logic: URL allowlist, dates, plurals, schedule, routes, colour contrast, built-HTML rules | **Vitest** | `pnpm test`, CI |
| Built-site guarantees: allowlist, CSP coverage of inline code and its order in `<head>`, required metadata, no `style=`, `on*=` or `<noscript>`, no `http:`; in the built CSS, the design system's limits (only the 2 radius tokens or 0, no shadow but the floating-layer token, no `!important` except Tailwind preflight's `[hidden]` rule, no physical left/right properties or values, no gradients, no line height in px), with `var()` resolved against the sheet's own custom properties so `leading-6` counts as 24 px | **`scripts/check-dist.ts`** (Node, no framework), using pure functions tested by Vitest; HTML parsed with **cheerio**, CSS with **PostCSS**. A Tailwind theme reset cannot remove the utilities Tailwind hard-codes (`rounded-full`, gradients, `left-*`) or arbitrary values, so the output is what gets checked | after every `astro build`, CI |
| Browser behaviour: keyboard navigation, menu dialog, submit link reachable, schedule states under a fake clock, no-JS fallback, privacy (no cookies, no third-party requests), the stylesheet loads | **Playwright Test** in Chromium and WebKit, against the built site served over HTTPS on localhost with a certificate made for each run (`tests/e2e/https-preview.ts`). The CSP's `upgrade-insecure-requests` makes WebKit fetch subresources from `https://localhost` even on an http page, so over http it would test unstyled pages | CI, local |
| Accessibility | **@axe-core/playwright**, every route in Arabic and English, light and dark | CI, local |
| Performance budgets | **Lighthouse CI** (`@lhci/cli`) with `assertMatrix` in `lighthouserc.cjs`: `resource-summary` size and count assertions per URL pattern (Lighthouse 13 has no budget-file audit, so a `budget.json` would be ignored), plus score and metric thresholds. SEO is asserted per audit because `robots.txt` belongs to the university's origin root, not this subfolder | CI |
| Visual review | Playwright screenshots at 360, 768, 1280 and 1920 px; goldens (`toHaveScreenshot`) cover every page at 360 px in WebKit and 1280 px in Chromium (the full width × engine grid was 42 MB per update, too heavy for git) and are generated on Linux in CI, because font rendering differs between Windows and Linux. The `workflow_dispatch` workflow `visual.yml` makes them (mode "update", uploaded as an artifact that a person reviews and commits, so the job needs no write access) and compares with them (mode "check"); the clock is frozen so the countdown draws the same text every run | CI artefact, local |
| Internal links | **linkinator** over the built site | CI |
| Design quality | **Impeccable** (`critique`, `audit`) during development; its deterministic detector pinned at `impeccable@4.11.0` in CI | local, CI |
| Secrets, dependencies, workflows | gitleaks (CI and a lefthook pre-commit hook), `pnpm audit`, actionlint, GitHub Actions pinned by commit SHA (pinact), Dependabot | CI, local |

**`PRODUCT.md` at the repository root.** Impeccable reads a root `PRODUCT.md` as product context. It is a short summary in which each section links to the document that owns the facts (PRD, design system, ADRs); those documents win on any disagreement. `.impeccable/config.json` holds detector settings shared by the team: today only waivers of the contrast rule for two deliberately bad HTML fixtures used to test the built-site guard. Impeccable's runtime folders ignore themselves.

## CI jobs

`.github/workflows/ci.yml` and `codeql.yml` define these jobs; branch protection on `main` requires them by id, so renaming one means updating the rule.

| Job id | What it runs |
|---|---|
| `build-test` | Unit tests, the build with the built-site guard, then Playwright (with axe and privacy checks) in Chromium and WebKit; uploads `dist/` for the jobs below |
| `lighthouse` | `lhci autorun` against the uploaded build |
| `links` | linkinator over every built page, served under the site's base path |
| `security` | gitleaks over the full history (binary verified by SHA-256) and `pnpm audit --audit-level moderate` |
| `design` | The Impeccable detector over `src/`; fails on any finding and writes a SARIF report |
| `design-upload` | Uploads that SARIF to code scanning; the only job in `ci.yml` with `security-events: write` |
| `analyze` | CodeQL for JavaScript and TypeScript (in `codeql.yml`, also weekly) |

## Why

- Each tool checks one guarantee the docs promise, and fails loudly.
- Pure functions plus a thin script keep the build guard testable without a browser; Playwright covers only what needs a browser.
- WebKit matters because Arabic shaping and line breaking differ in Safari, and many visitors use iPhones.
- No hosted services: everything runs in CI from pinned packages, so nothing leaves the repository.

## Consequences

- CI takes a few minutes per pull request (Playwright in two engines plus Lighthouse).
- Screenshot goldens must be regenerated in CI when the design changes on purpose.
- CodeQL, code-scanning upload, branch protection and secret-scanning push protection are free because the repository is public (made public on 25 Nov 2026 for that reason, after a history scan). The CodeQL workflow and the detector's SARIF upload depend on that; if the repository ever goes private on the free plan, they must be removed and `main` protection becomes a team rule.
- The owner waived an automated AI pull-request review for this static site on 26 Nov 2026, and every CI job above stays. The code review and the security review run on every branch diff before merge stand in for it.

Update 2026-12-09: the plurals unit tests were removed with `src/lib/plural.ts`.
