# ADR 0007: Verification and quality tooling

- Status: Proposed
- Date: 2026-11-25

## Context

The PRD's success criteria and the UX docs set checkable targets: zero axe violations in right-to-left and left-to-right layouts, Lighthouse budgets (Home ≤ 250 KB, JavaScript ≤ 10 KB, Arabic fonts ≤ 180 KB), every external link on a hostname allowlist, no inline code outside the Content Security Policy (CSP), and no third-party requests. The date and plural logic has edge cases (time zones, Arabic plural categories) that are easy to break silently. Each guarantee needs a tool that fails the build or the pull request, otherwise it decays.

## Decision

| Concern | Tool | Where it runs |
|---|---|---|
| Static analysis of our JavaScript/TypeScript | **CodeQL** (default queries) | CI |
| Unit logic: URL allowlist, dates, plurals, schedule, routes, colour contrast, built-HTML rules | **Vitest** | `pnpm test`, CI |
| Built-site guarantees: allowlist, CSP coverage of inline code, required metadata, no `style=` or `on*=` attributes, no `http:` | **`scripts/check-dist.ts`** (Node, no framework), using pure functions tested by Vitest; HTML parsed with **cheerio** | after every `astro build`, CI |
| Browser behaviour: keyboard navigation, menu dialog, submit link reachable, schedule states under a fake clock, no-JS fallback, privacy (no cookies, no third-party requests) | **Playwright Test** in Chromium and WebKit | CI, local |
| Accessibility | **@axe-core/playwright**, every route in Arabic and English, light and dark | CI, local |
| Performance budgets | **Lighthouse CI** (`@lhci/cli`) with `budget.json` | CI |
| Visual review | Playwright screenshots at 360, 768, 1280 and 1920 px; goldens (`toHaveScreenshot`) are added once pages are stable (milestone 7) and are generated on Linux in CI, because font rendering differs between Windows and Linux | CI artefact, local |
| Internal links | **linkinator** over the built site | CI |
| Design quality | **Impeccable** (`critique`, `audit`) during development; its deterministic detector pinned at `impeccable@4.11.0` in CI | local, CI |
| Secrets, dependencies, workflows | gitleaks (CI and a lefthook pre-commit hook), `pnpm audit`, actionlint, GitHub Actions pinned by commit SHA (pinact), Dependabot | CI, local |

**`PRODUCT.md` at the repository root.** Impeccable reads a root `PRODUCT.md` as product context. It is a short summary in which each section links to the document that owns the facts (PRD, design system, ADRs); those documents win on any disagreement. `.impeccable/config.json` holds detector settings shared by the team, including the waiver of the "overused font" rule for Inter, which is a brand font. Impeccable's runtime folders ignore themselves.

## Why

- Each tool checks one guarantee the docs promise, and fails loudly.
- Pure functions plus a thin script keep the build guard testable without a browser; Playwright covers only what needs a browser.
- WebKit matters because Arabic shaping and line breaking differ in Safari, and many visitors use iPhones.
- No hosted services: everything runs in CI from pinned packages, so nothing leaves the repository.

## Consequences

- CI takes a few minutes per pull request (Playwright in two engines plus Lighthouse).
- Screenshot goldens must be regenerated in CI when the design changes on purpose.
- CodeQL, code-scanning upload, branch protection and secret-scanning push protection are free because the repository is public (made public on 25 Nov 2026 for that reason, after a history scan). The CodeQL workflow and the detector's SARIF upload depend on that; if the repository ever goes private on the free plan, they must be removed and `main` protection becomes a team rule.
