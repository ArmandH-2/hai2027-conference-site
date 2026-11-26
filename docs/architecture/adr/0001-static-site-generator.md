# ADR 0001: Astro as a static site generator

- Status: Accepted
- Date: 2026-11-25
- Deciders: B2 (web team informed)

## Context

The site must be uploaded as static files under the university domain: the only hosting we know works today is putting files on IUL's server (the existing demo is a single HTML file in WordPress uploads). There is no backend and no data. The site has about 12 pages in two full languages plus one French page, so header, footer, dates and links repeat on ~25 pages. A three-person student team will update it until March 2027, and the university wants to reuse it for future conferences. The audience is on slow, expensive connections (see the performance budget).

## Options

1. **Hand-written HTML/CSS** (like the v4 demo). No tooling. Every shared part is copied into each file: a date change means editing ~25 files, which violates the one-source-of-truth rule and guarantees drift between Arabic and English.
2. **Eleventy (11ty).** Lean, mature static generator; templates + data files. No maintained component library for it, so all components would be hand-made; content validation needs extra code.
3. **Astro, static output.** Component-based templates rendered at build time, zero client JavaScript by default, built-in i18n routing, content collections with schema validation (Zod), image optimization, `base` path support. Has a maintained Astro-native component library (Starwind UI, ADR 0003).
4. **Next.js / a React SPA.** Ships a JavaScript runtime for content that never changes, needs hydration, heavier pages. Wrong tool.
5. **WordPress pages on the IUL site.** Would put us inside IUL's theme, plugins and admin accounts, which we don't control; RTL/LTR switching per page and our design system would be fought, not used.

## Decision

Astro with `output: 'static'`, `base: '/conferences/hai2027/'`, `trailingSlash: 'always'`, `build.format: 'directory'`. TypeScript in strict mode. pnpm as package manager.

## Why

- One source per fact: dates, links and people live once; layouts and components render them for every page and locale.
- Schema-checked content catches the realistic mistakes (wrong date format, missing English text) at build time.
- The output is plain files that work on any web server and under any subpath, which keeps every hosting option in ADR 0006 open.
- Zero JS by default fits the 10 KB JavaScript budget; we add small scripts only where needed.
- A component model lets us use a real component library instead of hand-made UI.

## Consequences

- The team needs Node.js and pnpm to build; editing content is still plain text files.
- Upgrades: Astro majors arrive about yearly; pin the version, upgrade deliberately after the conference.
- Build output must be uploaded somewhere; see ADR 0006.

## Amendment, 2026-11-26

Option 3 and the last reason above cite a component library (Starwind UI). [ADR 0003's amendment](0003-components-and-icons.md) dropped it under the anti-slop rules, so that reason no longer applies. Astro's other reasons stand: one source per fact, schema-checked content, plain static output under any subpath, and zero JavaScript by default.
