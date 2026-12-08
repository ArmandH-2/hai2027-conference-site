# HAI 2027 conference website: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a static Arabic (default, RTL) and English conference website under `/conferences/hai2027/` that meets the blueprint, its budgets and WCAG 2.2 AA, passes CI, plus a single-file Home fallback build.

**Architecture:** Astro static output renders typed content (YAML content collections, typed UI strings, one links config) into plain HTML and CSS. One catch-all route renders every page in every locale from a single route table. About 1 KB of client JavaScript adds date-relative text (days left, current milestone), the menu dialog and the disclosure menus. A post-build guard script fails the build on any broken guarantee (allowlist, CSP, metadata).

**Tech stack:** Astro 7.4, TypeScript strict, Tailwind CSS 4.3 on native HTML (no component library), `@tabler/icons` 3.53, Fontsource 5.3 files through the Astro Fonts API, pnpm 10, Node 24 LTS; Vitest 5, Playwright 1.65, `@axe-core/playwright` 4.14, `@lhci/cli` 0.16, linkinator 8, cheerio.

**Spec:** [`docs/product/prd.md`](../product/prd.md), [`docs/ux/`](../ux/), [`docs/design/design-system.md`](../design/design-system.md), [`docs/architecture/`](../architecture/). Binding for all UI and copy: [`docs/design/anti-slop-rules.md`](../design/anti-slop-rules.md). Content source of truth: the organizers' v4 draft (`Artifcats/drafts/v4-latest-2026-11-24.html`, outside the repo). Visual reference: the mocks approved on 26 Nov 2026, `docs/design/mocks/home-{ar,en}-1280.jpg` and `home-{ar,en}-360.jpg`, with [`mocks/REPORT.md`](../design/mocks/REPORT.md) (they replaced the 25 Nov mocks, which failed the [audit](../design/anti-slop-audit-2026-11-26.md)).

## Decisions taken before execution (owner, 25 Nov 2026)

These came from measuring, not from the spec.

| # | Finding | Decision |
|---|---|---|
| P1 | **The specified fonts exceed the budget.** Measured (Fontsource 5.3 WOFF2): Kufi Arabic 600 47.4 KB, 700 43.9 KB; Naskh Arabic variable 94.0 KB; Inter variable Latin 48.3 KB; Source Serif 4 400 20.1 KB, 600 21.5 KB, italic 400 20.1 KB. Arabic pages need **233.6 KB** (budget 180); Latin pages **110.0 KB** (budget 100). | **Keep the approved typography and raise the budgets:** Arabic fonts **240 KB**, Latin fonts **120 KB** (the English call for papers carries the Arabic verse, ≈ 204 KB, so it uses the 240 KB budget), Home total **300 KB**. Cost: about +0.3 s for fonts on Slow 4G on a first visit, cached afterwards. The lean alternative (Noto's own Latin subsets, 176.4 KB) and the conditions for switching are tracked in [issue #1](https://github.com/ArmandH-2/hai2027-conference-site/issues/1). Amends ADR 0004 and performance-budget.md in milestone 1. |
| P2 | **Repository visibility.** A private repository on the free plan has no branch protection, CodeQL, code scanning or push protection, and its Actions minutes ran out. | **Public** since 25 Nov 2026, after a history scan (gitleaks clean, no personal data); the repository was then recreated with a history that names people only by role. Secret scanning, push protection and Dependabot alerts and security updates are on; branch protection on `main` is set in Task 1.9 once the CI check names exist. |
| P3 | **The fallback deadline comes before the remaining pages.** ADR 0006 needs the single-file Home by 5 Dec 2026 if IUL IT hasn't answered O1. | Build order: foundation → layout → Home → call for papers / Submit / Dates → **fallback** → remaining pages → share cards, print, SEO. |
| P4 | **One string the spec doesn't give:** what the submission block says on the deadline day itself (0 days left). | Arabic «اليوم آخر يوم لاستلام الملخصات», English "Today is the last day to submit abstracts". |
| P5 | **PR previews** (ADR 0006) need a host. | Deferred. Organizers review screenshots attached to PRs until a host is chosen. |

### Revision, 26 Nov 2026

The owner asked for maximum professionalism and nothing that looks AI-made. UI tasks now follow [`docs/design/anti-slop-rules.md`](../design/anti-slop-rules.md), which wins over the design system on conflict. Every UI implementer and reviewer prompt names that file as binding, and every UI or copy PR includes the rulebook §5 checks in its description. The task lines below are edited in place; in short:

- **1.5:** contrast pairs only for the tokens that remain; no component library (ADR 0003 amended): Button and Table are written on the tokens.
- **2.2:** no official strip at all; the language links move into the header (V21, below).
- **2.4:** no CopyText; the contact email is a `mailto:` link.
- **2.5:** no StatusPill; the block shows one status sentence and, at most, a small days-left note. The component is renamed SubmissionBlock.
- **3.2:** ThemeList, DatesTable and a plain to-be-announced paragraph replace ThemeCard, Steps, Timeline, the striped Notice and TbaCard.
- **3.3:** Home sections as revised in page-specs.
- **4.2:** plain lists (no tick icons).
- **4.3:** DatesTable instead of a timeline.
- **6.3:** contact is a `mailto:` link only.
- **V21, narrating the interface (owner, later on 26 Nov):** no caption under external buttons, no "(Microsoft Forms)" in the submit label (it is "Submit an abstract" / «تقديم ملخص»), no official strip, no footer privacy sentence, no sentence introducing the contact email. Affects Tasks 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 4.1 and 4.2, edited in place. The Submit page keeps its security note and "Where your data goes" because that page is about submission. Why on-page domain statements are no defence: threat model T2.
- **Milestone 1 scope:** Task 1.5 and the font step of Task 1.6 moved to the start of milestone 2, because they depend on the revised design system. Milestone 1 ships without a visual layer.
- **Also:** fonts are IBM Plex (decided 26 Nov): Arabic pages ≈ 230 KB worst case (Plex Sans Arabic 600 + 700, Naskh variable, Plex Sans Latin), Latin pages 106.7 KB, both inside P1's raised budgets. Task 1.6 installs these instead of the Task 1.1 font packages. Task 7.1 drops the gold rule from the share card (gold stays inside the mark).

## Global constraints

Every task's requirements include these. Values are copied from the spec.

- Astro `output: 'static'`, `base: '/conferences/hai2027/'`, `trailingSlash: 'always'`, `build.format: 'directory'`, `build.inlineStylesheets: 'never'`. TypeScript strict. pnpm. ([ADR 0001](../architecture/adr/0001-static-site-generator.md))
- Locales: `ar` (default, `/ar/`, `dir="rtl"`), `en` (`/en/`, `dir="ltr"`); the root `/` is a static redirect page to `/ar/` (ADR 0002 amendment, 26 Nov 2026). French: one page at `/fr/`, published only when the organizers' text arrives (PRD O2). English ASCII slugs in every locale. No automatic language redirect. ([ADR 0002](../architecture/adr/0002-i18n-and-rtl.md))
- Direction set once on `<html>`. Logical CSS properties only; physical `left`/`right`, `margin-left` and the like are banned in components. LTR tokens inside Arabic are isolated with `<bdi>` or `dir="ltr"`, generated by components, never typed as RLM/LRM. ([rtl-and-bidi.md](../ux/rtl-and-bidi.md))
- Western digits (0–9) in every language. Arabic dates: `12 كانون الثاني (يناير) 2027`; range `17 و18 آذار (مارس) 2027`. English `12 January 2027`, range `17–18 March 2027`. French `12 janvier 2027`, range `17–18 mars 2027`. Every rendered date in `<time datetime>`. All deadlines are Beirut time.
- Arabic plurals through `Intl.PluralRules('ar')`, one string per category; components never concatenate Arabic words.
- Every external URL comes from `src/config/links.ts` and must have an exact hostname on the allowlist: `iul.edu.lb`, `forms.cloud.microsoft`, `forms.office.com`, `cmt3.research.microsoft.com`, `privacy.microsoft.com`, `www.openstreetmap.org`, `maps.google.com`, plus partner domains added with their entries. HTTPS only. The build fails otherwise.
- External links: same tab (no `target="_blank"`), `rel="noreferrer"`, plain button or link text that names the action, and no caption saying where it goes (rulebook V21). The allowlist above is the control that matters (threat model T2).
- CSP meta on every page: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests`, emitted by Astro's `security.csp` (hashes for any inline code Astro emits). No inline `style=` or `on*=` attributes. The JSON-LD block is the only hand-written inline script. ([threat model T5](../architecture/threat-model.md))
- Zero third-party requests, zero cookies, no localStorage, no analytics, no embeds.
- Budgets per page (compressed): HTML ≤ 30 KB, CSS ≤ 25 KB, JS ≤ 10 KB (date script ≤ 1 KB), Arabic fonts ≤ 240 KB, Latin fonts ≤ 120 KB, Home total ≤ 300 KB (raised by P1), ≤ 15 requests. Lighthouse mobile: Performance ≥ 95, Accessibility / Best Practices / SEO = 100, LCP ≤ 2.5 s, CLS ≤ 0.05, TBT ≤ 100 ms. ([performance-budget.md](../ux/performance-budget.md))
- WCAG 2.2 AA; zero axe violations in AR and EN; focus outline 2 px `--focus`, 3 px offset; targets ≥ 44 × 44 px; skip link first; one `h1`; no motion beyond 180 ms colour/press feedback; everything instant under `prefers-reduced-motion`. ([accessibility.md](../ux/accessibility.md))
- Mobile first. Breakpoints: phablet 480, tablet 768, laptop 960, desktop 1140 px. Sticky submit bar below 960 px, 64 px + safe-area inset, reserved with `scroll-padding-bottom`. No horizontal scroll at ≥ 320 px. ([responsive.md](../ux/responsive.md))
- One filled primary button per view: the submission link (or, on Attend, the registration link).
- [`anti-slop-rules.md`](../design/anti-slop-rules.md) is binding for every UI and copy change: no eyebrows, pills, side stripes, card grids, step rows, timelines, arrows on links, decorative icons or imagery, and no narrating the interface (V21). Every reviewer prompt checks V21 by reading each line of visible copy. Every UI or copy PR lists the rulebook §5 checks and their results.
- Tokens, type scale, radii, elevation, motion and icon names exactly as [design-system.md](../design/design-system.md). Icons only from Tabler, inlined at build, `aria-hidden`. The header shows the IUL seal first, then the 2.3 KB mark SVG plus live text; never the outlined lockups. The seal is never recoloured.
- Content is copied from v4, not rewritten, except where page-specs gives new copy. Nothing invented: no speakers, partners, photos, phone number or committee spellings beyond v4 until the organizers confirm (O4–O9). Unconfirmed items use the "to be announced" state.
- Repo hygiene: tool artefacts (`CLAUDE.md`, `.claude/`, `.caveman.json`, `.playwright-mcp/`) stay in `.git/info/exclude`; `.gitignore` holds only project entries. Conventional Commits; one feature branch and one PR per milestone; nothing merges to `main` without the owner's OK. Docs change in the same PR as the code they describe.

## Review focus

Inputs the spec implies but no feature test would naturally hit. Each has a test in the task that owns the code.

1. **Build machine time zone.** A build or test run west of UTC must not render 12 January as 11 January. Test: date formatting under `TZ=America/Los_Angeles` (Task 1.3).
2. **Visitors outside Beirut on the deadline day.** At 22:30 on 12 Jan in California it is already 13 Jan in Beirut: the submission block must say closed. Test: Playwright clock + `timezoneId` (Task 2.5).
3. **JavaScript blocked or failing.** The submission block must still show the absolute deadline, never an empty or "NaN days" countdown. Test: JS-disabled context (Task 2.5).
4. **English pages downloading Arabic fonts** through the «العربية» language link. Test: on `/en/` no font request contains `arabic`, except on the call for papers (verse exception) (Task 2.2).
5. **Lookalike and smuggled URLs** (`forms-cloud-microsoft.com`, `https://forms.cloud.microsoft@evil.example`, `forms.cloud.microsoft.evil.example`, trailing dot, `http:`). Test: allowlist unit tests (Task 1.2).

Also covered: French "1er" for the first day of a month (`1er mars 2027`, Task 1.3); 320 px and 200% zoom reflow with the long email and domain strings (Task 2.6).

## File structure

```
astro.config.mjs            base, i18n, CSP, fonts, Tailwind plugin
pnpm-workspace.yaml         minimumReleaseAge, onlyBuiltDependencies
vitest.config.ts · playwright.config.ts · lighthouserc.cjs · budget.json (not built: replaced by resource-summary assertions in lighthouserc.cjs) · lefthook.yml
.github/workflows/ci.yml · codeql.yml · .github/dependabot.yml
scripts/
  check-dist.ts             post-build guard (CLI), uses lib/dist-rules.ts
  lib/dist-rules.ts         pure functions over HTML strings
  build-single.ts           milestone 5 fallback builder
src/
  config/links.ts           every external URL + ALLOWED_HOSTS (validated at import)
  config/site.ts            conference facts, submission.system flag, contact
  lib/url.ts                isAllowedUrl, assertAllowedUrls, domainOf
  lib/dates.ts              formatDate, formatDateRange
  lib/plural.ts             pluralForm
  lib/schedule.ts           beirutToday, daysUntil, panelState, isShown
  lib/routes.ts             PAGES, pagePath, localeOf, alternates
  i18n/ui.ts · ar.ts · en.ts   typed UI strings
  content.config.ts         Zod schemas: dates, people, pages
  content/dates.yaml · people.yaml · pages/{ar,en}/<page>.yaml
  styles/global.css         imports: tokens, theme, base, print
  styles/tokens.css         design tokens, light + dark
  components/layout/        SiteHeader, MainNav, MobileMenu, LanguageLinks, SiteFooter, StickySubmitBar, SkipLink
  components/               Icon, ExternalAction, SubmissionBlock, DefinitionList, DatesTable, ThemeList, Notice, TbaParagraph, LegalArticles, Verse, LocalDate, LastUpdated, JsonLd
  scripts/                  schedule.ts, disclosure.ts, menu.ts   (client, bundled by Astro)
  layouts/BaseLayout.astro  html lang/dir, head metadata, fonts, CSP
  views/                    one view per page: Home.astro, CallForPapers.astro, …
  pages/[...path].astro     the only route: getStaticPaths over PAGES × locales
  pages/404.astro
public/                     favicons, manifest, og cards, seal + mark SVG
tests/unit/ · tests/e2e/ · tests/fixtures/
docs/plans/ · docs/runbooks/
```

Why one catch-all route: the page list exists once (`PAGES`), and the navigation, sitemap, language links, tests and Lighthouse URL list all read it. Twenty-two thin route files would be twenty-two places to forget a page.

---

## Milestone 1: foundation (branch `feat/foundation`)

### Task 1.1: scaffold and toolchain

**Files:** create `package.json`, `pnpm-workspace.yaml`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `.gitattributes`, `.gitignore`, `.editorconfig`, `.node-version`, `src/pages/[...path].astro` (placeholder), `src/env.d.ts`.

- [ ] **Step 1:** write `package.json` by hand (no starter template, so nothing arrives that we didn't choose): `"type": "module"`, `"packageManager": "pnpm@10.34.6"`, `"engines": {"node": ">=24"}`, scripts `dev`, `build` = `astro check && astro build && node scripts/check-dist.ts`, `preview`, `test` = `vitest run`, `e2e` = `playwright test`. Install exact versions (`pnpm add -E`): astro, @astrojs/check, typescript, tailwindcss, @tailwindcss/vite, @tabler/icons, @fontsource/noto-kufi-arabic, @fontsource-variable/noto-naskh-arabic, @fontsource-variable/inter, @fontsource/source-serif-4; dev: vitest, @playwright/test, @axe-core/playwright, @lhci/cli, linkinator, cheerio, lefthook.
- [ ] **Step 2:** `pnpm-workspace.yaml`: `minimumReleaseAge: 4320` (three days: most malicious package versions are caught and pulled within hours to days), `onlyBuiltDependencies: [esbuild, sharp, lefthook]`.
- [ ] **Step 3:** `astro.config.mjs` with the global-constraint values, `site: 'https://iul.edu.lb'`, `i18n: { locales: ['ar','en'], defaultLocale: 'ar', routing: { prefixDefaultLocale: false } }` (superseded by Task 1.4b: `prefixDefaultLocale: true`), `vite.plugins: [tailwindcss()]`. `tsconfig.json` extends `astro/tsconfigs/strictest`.
- [ ] **Step 4:** `.gitattributes` = `* text=auto eol=lf` plus binary types; renormalize once (`git add --renormalize .`). `.node-version` = `24`.
- [ ] **Step 5:** Verify: `pnpm build` (check-dist stubbed to exit 0 until Task 1.7) writes `dist/index.html`; `pnpm preview` serves it at `http://localhost:4321/conferences/hai2027/`.
- [ ] **Step 6:** Commit `build: scaffold Astro static site with pnpm and strict TypeScript`.

### Task 1.2: links config and hostname allowlist (TDD)

**Files:** create `src/lib/url.ts`, `src/config/links.ts`, `src/config/site.ts`, `tests/unit/url.test.ts`, `tests/unit/site.test.ts`.

**Interfaces (produces):**
- `isAllowedUrl(url: string, allowed: readonly string[]): boolean`: true only for `https:` URLs whose lower-cased hostname exactly equals an allowed host; `mailto:` allowed only when the address's domain is `iul.edu.lb`.
- `assertAllowedUrls(urls: Record<string, string | null>, allowed: readonly string[]): void`: throws one `Error` that lists every offending key.
- `domainOf(url: string): string`: hostname for display (`forms.cloud.microsoft`), used only by the Submit page's security note.
- `links.ts`: `ALLOWED_HOSTS` (the global-constraint list, `as const`) and `links = { submissionForms: 'https://forms.cloud.microsoft/r/qVSQvsQJGm', submissionCmt: null, attendeeForm: null, microsoftPrivacy: 'https://privacy.microsoft.com/privacystatement', venueMap: <OpenStreetMap URL of the Wardaniyeh campus, verified by hand>, iul: 'https://iul.edu.lb/' }`; calls `assertAllowedUrls(links, ALLOWED_HOSTS)` at module load.
- `site.ts`: `site = { submission: { system: 'forms' as 'forms' | 'cmt' }, contactEmail: 'conferences@iul.edu.lb', phone: null, registrationOpen: false }` and `submissionUrl(): string`, which returns the URL for the active system and throws `"submission.system is 'cmt' but links.submissionCmt is not set"` when the CMT link is missing.

- [ ] **Step 1: failing tests** in `tests/unit/url.test.ts`:
```ts
const A = ['forms.cloud.microsoft', 'iul.edu.lb'] as const;
it.each([
  ['https://forms.cloud.microsoft/r/x', true],
  ['https://FORMS.CLOUD.MICROSOFT/r/x', true],
  ['http://forms.cloud.microsoft/r/x', false],
  ['https://forms-cloud-microsoft.com/r/x', false],
  ['https://forms.cloud.microsoft.evil.example/r/x', false],
  ['https://forms.cloud.microsoft@evil.example/r/x', false],
  ['https://forms.cloud.microsoft./r/x', false],
  ['https://xn--frms-cloud-microsoft-6nb.com/', false],
  ['mailto:conferences@iul.edu.lb', true],
  ['mailto:conferences@evil.example', false],
  ['javascript:alert(1)', false],
])('isAllowedUrl(%s) is %s', (u, ok) => expect(isAllowedUrl(u, A)).toBe(ok));
it('lists every bad key', () =>
  expect(() => assertAllowedUrls({ a: 'https://x.example/', b: null, c: 'http://iul.edu.lb/' }, A)).toThrow(/a.*c/s));
it('domainOf', () => expect(domainOf('https://forms.cloud.microsoft/r/x')).toBe('forms.cloud.microsoft'));
```
`tests/unit/site.test.ts`: with `system: 'cmt'` and `submissionCmt: null`, `submissionUrl()` throws the message above; with `forms` it returns the Forms URL.
- [ ] **Step 2:** `pnpm test` → fails (modules missing).
- [ ] **Step 3:** implement with the WHATWG `URL` parser (it resolves userinfo tricks to the real host); reject a hostname ending in `.`.
- [ ] **Step 4:** `pnpm test` → passes.
- [ ] **Step 5:** commit `feat(config): add links config with hostname allowlist`.

### Task 1.3: dates, plurals and schedule (TDD)

**Files:** create `src/lib/dates.ts`, `src/lib/plural.ts`, `src/lib/schedule.ts`, `tests/unit/{dates,plural,schedule}.test.ts`.

**Interfaces (produces):**
- `type Locale = 'ar' | 'en' | 'fr'`.
- `formatDate(locale: Locale, iso: string): string` and `formatDateRange(locale: Locale, startIso: string, endIso: string): string` (same month only; throws otherwise). Arabic uses two hand-written month arrays (Levantine: كانون الثاني، شباط، آذار، نيسان، أيار، حزيران، تموز، آب، أيلول، تشرين الأول، تشرين الثاني، كانون الأول; standard: يناير، فبراير، مارس، أبريل، مايو، يونيو، يوليو، أغسطس، سبتمبر، أكتوبر، نوفمبر، ديسمبر). English and French use `Intl.DateTimeFormat` with `timeZone: 'UTC'`. Invalid ISO (`2027-02-30`) throws.
- `pluralForm(locale: Locale, n: number, forms: { other: string } & Partial<Record<Intl.LDMLPluralRule, string>>): string`: picks `forms[new Intl.PluralRules(locale).select(n)] ?? forms.other` and replaces `{n}` with the Western-digit number.
- `beirutToday(now: Date): string` → `YYYY-MM-DD` in `Asia/Beirut` (via `Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Beirut' })`, so daylight saving never needs special-casing).
- `daysUntil(now: Date, iso: string): number`: calendar days from Beirut today to `iso`; 0 on the day itself, negative after.
- `type PanelState = 'open' | 'awaiting-decision' | 'full-paper' | 'program' | 'past'` and `panelState(now: Date, m: { abstractDeadline: string; decision: string; fullPaperDeadline: string; conferenceEnd: string }): PanelState`: `open` while `daysUntil(abstractDeadline) >= 0`; `awaiting-decision` until the decision day inclusive; `full-paper` until the full-paper deadline inclusive; `program` until the conference end inclusive; then `past`.
- `isShown(now: Date, from: string | null, until: string | null): boolean`, inclusive Beirut-day bounds.

- [ ] **Step 1: failing tests**, with the spec's values:
```ts
expect(formatDate('ar', '2027-01-12')).toBe('12 كانون الثاني (يناير) 2027');
expect(formatDateRange('ar', '2027-03-17', '2027-03-18')).toBe('17 و18 آذار (مارس) 2027');
expect(formatDate('en', '2027-01-12')).toBe('12 January 2027');
expect(formatDateRange('en', '2027-03-17', '2027-03-18')).toBe('17–18 March 2027');
expect(formatDate('fr', '2027-01-12')).toBe('12 janvier 2027');
expect(formatDate('fr', '2027-03-01')).toBe('1er mars 2027');
expect(formatDateRange('fr', '2027-03-17', '2027-03-18')).toBe('17–18 mars 2027');
expect(() => formatDate('en', '2027-02-30')).toThrow();
// time zone: the suite also runs with TZ=America/Los_Angeles (vitest config `env`)
const days = { one: 'يوم واحد متبقٍّ', two: 'يومان متبقيان', few: '{n} أيام متبقية', many: '{n} يومًا متبقيًا', other: '{n} يوم متبقٍّ' };
expect([1, 2, 3, 11, 100].map(n => pluralForm('ar', n, days))).toEqual(
  ['يوم واحد متبقٍّ', 'يومان متبقيان', '3 أيام متبقية', '11 يومًا متبقيًا', '100 يوم متبقٍّ']);
expect(pluralForm('en', 1, { one: '{n} day left', other: '{n} days left' })).toBe('1 day left');
const m = { abstractDeadline: '2027-01-12', decision: '2027-01-25', fullPaperDeadline: '2027-03-01', conferenceEnd: '2027-03-18' };
expect(daysUntil(new Date('2026-12-01T10:00:00Z'), '2027-01-12')).toBe(42);
expect(panelState(new Date('2027-01-12T21:30:00Z'), m)).toBe('open');            // 23:30 Beirut
expect(panelState(new Date('2027-01-12T22:30:00Z'), m)).toBe('awaiting-decision'); // 00:30 on 13 Jan Beirut
expect(panelState(new Date('2027-01-26T08:00:00Z'), m)).toBe('full-paper');
expect(panelState(new Date('2027-03-02T08:00:00Z'), m)).toBe('program');
expect(panelState(new Date('2027-03-20T08:00:00Z'), m)).toBe('past');
```
- [ ] **Step 2:** run, see failures. **Step 3:** implement. **Step 4:** run with default TZ and with `TZ=America/Los_Angeles` (two Vitest projects in `vitest.config.ts`), all pass.
- [ ] **Step 5:** commit `feat(lib): add locale date formatting, plurals and Beirut-time schedule`.

### Task 1.4: route table and catch-all route (TDD)

**Files:** create `src/lib/routes.ts`, `tests/unit/routes.test.ts`; modify `src/pages/[...path].astro`.

**Interfaces (produces):**
- `type SiteLocale = 'ar' | 'en'`; `PAGES = ['home','call-for-papers','submit','dates','program','keynotes','committees','partners','venue','attend','contact'] as const`; `type PageId = typeof PAGES[number]`.
- `pagePath(locale: SiteLocale, page: PageId, hash?: string): string` → `pagePath('ar','home')` = `/conferences/hai2027/` (superseded by Task 1.4b: now `/conferences/hai2027/ar/`), `pagePath('en','dates')` = `/conferences/hai2027/en/dates/`, `pagePath('en','venue','remote')` = `/conferences/hai2027/en/venue/#remote`. Reads the base from `import.meta.env.BASE_URL`, so a new `base` needs no code change.
- `FR_PATH = '/conferences/hai2027/fr/'` and `FR_PUBLISHED = false` (flipped when O2 arrives).
- `staticPaths(): { params: { path: string | undefined }; props: { locale: SiteLocale; page: PageId } }[]` for `getStaticPaths`.

- [ ] **Step 1:** failing tests for the three `pagePath` examples, for `staticPaths().length === 22`, and that no generated path contains a non-ASCII character.
- [ ] **Step 2–4:** red, implement, green. The route renders a placeholder `<h1>` per page until the views exist.
- [ ] **Step 5:** commit `feat(routing): add route table and single catch-all route`.

### Task 1.4b: explicit `/ar/` prefix and root redirect page (added 26 Nov 2026)

**Files:** modify `src/lib/routes.ts`, `tests/unit/routes.test.ts`, `astro.config.mjs` (i18n `prefixDefaultLocale: true`), `src/layouts/BaseLayout.astro` only if needed, `scripts/lib/dist-rules.ts` and its tests; create `src/pages/index.astro` (root redirect page).

- [ ] **Step 1: failing tests:** `pagePath('ar','home')` = `/conferences/hai2027/ar/`, `pagePath('ar','dates')` = `/conferences/hai2027/ar/dates/`, `pagePath('en','dates')` unchanged; `staticPaths()` still 22 entries, every Arabic path starts with `ar`; a dist-rules test that a root redirect fixture (meta refresh to `ar/`, canonical to `/ar/`, `noindex`, CSP meta first) passes and the same page without CSP meta fails.
- [ ] **Step 2–4:** red, implement, green. The root page: `<html lang="ar" dir="rtl">`, title, CSP meta (same policy), then `<meta http-equiv="refresh" content="0; url=ar/">`, canonical `https://iul.edu.lb/conferences/hai2027/ar/`, `<meta name="robots" content="noindex">`, and a body with two plain links (العربية → `ar/`, English → `en/`). `x-default` everywhere points to the `/ar/` twin.
- [ ] **Step 5:** `pnpm build` passes; dist has `index.html` (redirect) plus 22 pages under `ar/` and `en/`. Commit `feat(routing): move Arabic under /ar/ with a static root redirect`.

### Task 1.5: tokens, base styles and icons

**Files:** create `src/styles/{global,tokens,base}.css`, `src/components/Icon.astro`, `tests/unit/contrast.test.ts`.

- [ ] **Step 1: failing contrast test.** Parse `tokens.css` (light block and dark block), compute WCAG relative-luminance contrast, and assert every text pair in the design-system §2 table, and only those (the removed tokens have no tests): `ink/paper ≥ 4.5`, `heading/paper ≥ 4.5`, `muted/paper ≥ 4.5`, `action/paper ≥ 4.5`, `white/action ≥ 4.5`, `white/action-hover ≥ 4.5`, `action-on-navy/navy ≥ 4.5`, `navy/action-on-navy ≥ 4.5`, `focus/paper ≥ 3`, and the dark pairs (`ink/paper`, `heading/paper`, `muted/paper`, `action-text/action`) ≥ 4.5. Gold has no text pair: it never carries text.
- [ ] **Step 2:** red. **Step 3:** write `tokens.css` with the exact hex values from design-system §2, dark values under `@media (prefers-color-scheme: dark)`; the submission block stays `#132B47` in dark. **Step 4:** green.
- [ ] **Step 5:** Button (primary, secondary, on-navy; `<a>` for links, `<button>` for actions) and Table styles in `base.css` on the tokens: logical properties only, no `style=` attributes, visible focus (2 px `--focus`, 3 px offset), minimum height 48 px, the two radii only.
- [ ] **Step 6:** `Icon.astro`: props `name: IconName` (a union of the 5 action icons in design-system §5), `class?`. No directional variant: the site has no arrows. Loads `@tabler/icons/icons/outline/<name>.svg?raw` through `import.meta.glob` restricted to those names; sets `aria-hidden="true"`, `width/height="1.25em"`, `stroke-width="1.75"`.
- [ ] **Step 7:** commit `feat(design): add tokens with contrast tests, base styles and icons`.

### Task 1.6: fonts and base layout

**Files:** modify `astro.config.mjs`; create `src/layouts/BaseLayout.astro`, `src/components/JsonLd.astro`; modify `docs/architecture/adr/0004-font-hosting.md`, `docs/design/design-system.md` §3.

- [ ] **Step 1:** replace the Task 1.1 font packages with `@fontsource/ibm-plex-sans-arabic`, `@fontsource-variable/noto-naskh-arabic`, `@fontsource-variable/ibm-plex-sans`, `@fontsource/ibm-plex-serif` (exact versions). Astro Fonts API, `fontProviders.local()`, files from `node_modules/@fontsource*/*/files/` (the lockfile pins their integrity): `--font-display-ar` (IBM Plex Sans Arabic 600, 700; arabic subset), `--font-naskh` (Noto Naskh Arabic variable 400–700; arabic subset), `--font-sans` (IBM Plex Sans variable; latin, also used on Arabic pages for digits and Latin fragments), `--font-serif` (IBM Plex Serif 400, 600 and italic 400; latin). Optimized fallbacks on.
- [ ] **Step 2:** `BaseLayout.astro` props `{ locale: 'ar' | 'en' | 'fr'; page: PageId | 'fr-cfp' | '404'; title: string; description: string }`. Emits `<html lang dir>`; `<Font>` tags for the locale's families only, preloading only the reading face (Naskh on Arabic, Plex Serif on Latin); `title`, `description`, canonical (absolute on `https://iul.edu.lb/conferences/hai2027/…`), `hreflang` ar / en / x-default (and fr on call-for-papers when `FR_PUBLISHED`), `theme-color #0F2A47`, `robots` (`noindex, nofollow` when `PUBLIC_PREVIEW=1`). On Latin pages, `.lang-link:lang(ar)` uses `system-ui` so the «العربية» link doesn't download Plex Sans Arabic.
- [ ] **Step 3:** `security.csp` in `astro.config.mjs`: `scriptDirective.resources: ["'self'"]`, `styleDirective.resources: ["'self'"]`, `directives` = the rest of the global-constraint CSP. Verify in `dist/index.html` that the meta exists and contains every directive.
- [ ] **Step 4:** update ADR 0004 (amended in the anti-slop revision; correct the numbers only if the build measures differently) and performance-budget.md (the raised numbers and why). Commit `feat(layout): self-host fonts and add base layout with CSP`.

### Task 1.7: built-site guard (TDD)

**Files:** create `scripts/lib/dist-rules.ts`, `scripts/check-dist.ts`, `tests/unit/dist-rules.test.ts`, `tests/fixtures/{good,bad-*}.html`.

**Interfaces (produces):**
- `type Violation = { file: string; rule: string; detail: string }`.
- `checkHtml(file: string, html: string, allowed: readonly string[]): Violation[]` with these rules: `html-lang-dir`, `title`, `description`, `canonical`, `hreflang` (except `404.html`), `csp-meta` (present, contains every required directive), `inline-script` (inline `<script>` without `src` must be `type="application/ld+json"` or have its sha256 in the CSP), `inline-style` (every `<style>` hashed in the CSP), `style-attr`, `event-attr` (`on*=`), `insecure-url` (`http:` in `href`/`src`/`srcset`/`content`), `external-host` (every absolute URL on the allowlist), `external-rel` (external `<a>` has `rel` with `noreferrer` and no `target`).
- `check-dist.ts` walks `dist/**/*.html`, prints violations grouped by file, exits 1 if any.

- [ ] **Step 1:** one failing test per rule: a minimal valid fixture yields `[]`; each `bad-*` fixture yields exactly its rule.
- [ ] **Step 2–4:** red, implement with cheerio and `node:crypto`, green.
- [ ] **Step 5:** wire into `pnpm build`; a full build is clean. Commit `test(build): fail the build on allowlist, CSP and metadata violations`.

### Task 1.8: browser tests and budgets

**Files:** create `playwright.config.ts`, `tests/e2e/{a11y,privacy}.spec.ts`, `tests/e2e/routes.ts`, `lighthouserc.cjs`, `budget.json`. *(Built differently: Lighthouse 13 has no budget-file audit, so `budget.json` was never created. The budgets are `resource-summary` assertions in `lighthouserc.cjs`.)*

- [ ] **Step 1:** `playwright.config.ts`: `webServer` = `pnpm preview` on port 4321, `baseURL` `http://localhost:4321`, projects `chromium` and `webkit`. `tests/e2e/routes.ts` exports every URL from `staticPaths()`.
- [ ] **Step 2:** `a11y.spec.ts`: for every route, light and dark (`colorScheme`), `AxeBuilder` with tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` → `violations` equals `[]`.
- [ ] **Step 3:** `privacy.spec.ts`: for every route, every request URL starts with the preview origin; `context.cookies()` is empty; `localStorage.length` is 0.
- [ ] **Step 4:** *(Replaced by `resource-summary` size and count assertions in `lighthouserc.cjs`; no `budget.json` exists.)* `budget.json` with the global-constraint numbers (`resourceSizes` script 10, stylesheet 25, font 240 on Arabic paths and `/en/call-for-papers/` / 120 on other `/en/*`, total 300 on Home; `resourceCounts` total 15, third-party 0). `lighthouserc.cjs`: `staticDistDir: 'dist'` cannot serve under a base, so `startServerCommand: 'pnpm preview'`, URLs = Home, call for papers and Submit in both locales; assertions: performance ≥ 0.95, accessibility, best-practices and seo = 1, LCP ≤ 2500, CLS ≤ 0.05, TBT ≤ 100.
- [ ] **Step 5:** run `pnpm e2e` and `pnpm dlx @lhci/cli@0.16.1 autorun` locally: pass on the placeholder pages. Commit `test(e2e): add axe, privacy and Lighthouse budget checks`.

### Task 1.9: CI and repository safety

**Files:** create `.github/workflows/ci.yml`, `.github/workflows/codeql.yml` (JavaScript/TypeScript, default queries), `.github/dependabot.yml`, `lefthook.yml`.

- [ ] **Step 1:** `ci.yml` on `pull_request` and `push` to `main`, `permissions: contents: read`, jobs: **build-test** (checkout, pnpm setup, Node from `.node-version`, `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm build`, `pnpm exec playwright install --with-deps chromium webkit`, `pnpm e2e`, upload `test-results/` and the screenshots as artefacts), **lighthouse** (needs build-test; uploads the report), **links** (linkinator over the preview server), **security** (gitleaks over the full history, `pnpm audit --audit-level moderate`), **design** (`pnpm dlx impeccable@4.11.0 detect --sarif src/`, uploaded to code scanning).
- [ ] **Step 2:** pin every action by commit SHA with `pinact run`; `actionlint` reports nothing.
- [ ] **Step 3:** `dependabot.yml`: npm and github-actions, weekly, grouped minor/patch. `lefthook.yml`: pre-commit `gitleaks git --pre-commit --staged --redact` that skips with a warning when gitleaks isn't installed (CI is the real gate).
- [ ] **Step 4:** push the branch, open PR "Milestone 1: foundation", CI green. Then protect `main`: require a pull request and the `build-test`, `lighthouse`, `links`, `security` and CodeQL checks; block force pushes and deletion; zero required approvals (a solo owner can't approve their own PR); admins can still override in an emergency.
- [ ] **Step 5:** run `/code-review` and `/security-review` on the branch diff; fix or answer each finding. Update README "Status". Report to the owner; merge only on their OK.

## Milestone 2: layout shell (branch `feat/layout-shell`)

### Task 2.1: UI strings

**Files:** create `src/i18n/ui.ts` (`interface UiStrings`), `src/i18n/ar.ts`, `src/i18n/en.ts` (`satisfies UiStrings`), `tests/unit/i18n.test.ts`.

Covers: skip link, language names, the language-suggestion link ("Read this page in English"), nav labels and group names (sitemap table), menu button, footer about line, Contact heading and copyright line, submit button ("Submit an abstract" / «تقديم ملخص»), the Submit page's security note template ("This website never asks for a password. Submit only through the form linked on this page, on {domain}, and ignore emails that ask you to submit anywhere else."), panel labels for every `PanelState`, the status sentences (open, closed, each later state), the plural forms for days left (rtl-and-bidi table), P4's last-day string, the word "next" for the DatesTable, the to-be-announced sentences, "Last updated" prefix. Test: both locales have identical key sets, including nested plural objects (a missing key also fails `astro check`).

- [ ] Steps: failing key-parity test → write strings (Arabic copied from v4 and page-specs) → green → commit `feat(i18n): add typed Arabic and English UI strings`.

### Task 2.2: language links, language suggestion, skip link

**Files:** `src/components/layout/{LanguageLinks,SkipLink}.astro`, `tests/e2e/language.spec.ts`.

- No official strip (rulebook V21; threat model T2). Language links sit at the header's end at every width, beside the Menu control on narrow screens. Language links: Arabic pages show `English · Français`, English pages `العربية · Français`; each link has `lang` and `hreflang`; the Français link renders only when `FR_PUBLISHED`. Switching keeps the page (`pagePath(other, page)`).
- Language suggestion (Arabic pages only, ADR 0002 amendment): `src/scripts/lang-suggest.ts` shows one plain link "Read this page in English" (`lang="en"`) to the `/en/` twin, with a text dismiss button, only when `navigator.languages` puts English before Arabic. External script, no storage, inside the JS budget, no icon or banner styling. e2e: an Arabic page with browser locale `en-US` shows it and dismiss hides it; with `ar-LB` nothing shows; English pages never show it; with JavaScript off nothing shows.
- [ ] e2e: from `/ar/dates/` the English link goes to `/en/dates/` and back; on `/en/` no font request URL contains `arabic` (review focus 4).
- [ ] Commit `feat(layout): add language links, language suggestion and skip link`.

### Task 2.3: header and navigation

**Files:** `src/components/layout/{SiteHeader,MainNav,MobileMenu}.astro`, `src/scripts/{disclosure,menu}.ts`, `public/brand/{iul-seal.*,hai2027-mark.svg}`, `tests/e2e/navigation.spec.ts`.

- Header: IUL seal (raster as supplied, until O3 brings a vector; explicit `width`/`height`, `alt` "Islamic University of Lebanon" in the page language), then the 2.3 KB mark (copied from the logo kit, unmodified) plus the live title from 768 px, and the language links at the header's end; desktop (≥ 1140 px) shows the seven nav items; there is no separate header submit button (owner decision, 26 Nov 2026): the nav's Submit item is the header's only submit entry. The seal is clipped to its disc in CSS (design-system §1).
- Disclosure menus (About, Attend): `<button aria-expanded aria-controls>`, toggle on click/Enter/Space, Esc closes and returns focus; no hover-open. `aria-current="page"` with a 2 px `--action` underline.
- Below 1140 px: "Menu / القائمة" button opens a native `<dialog>` via `showModal()`; without JS the button is a link to `#site-map`.
- [ ] e2e (Chromium and WebKit): Tab reaches the About button, Enter expands, Esc collapses with focus on the button; at 360 px the dialog opens, traps focus, Esc closes, focus returns to the menu button; current page has `aria-current`.
- [ ] Commit `feat(layout): add header with seal and mark, disclosure nav and menu dialog`.

### Task 2.4: footer

**Files:** `src/components/layout/SiteFooter.astro`.

- About line, full site map (`id="site-map"`, both groups, the no-JS navigation), a "Contact" heading and the email as a `mailto:` link in `<bdi>` (no sentence introducing it, no copy button, no phone line while `site.phone` is null), the Arabic tagline (Arabic site only), the copyright line "© 2027 Islamic University of Lebanon" (no privacy sentence, V21).
- [ ] e2e: the contact link's `href` is `mailto:` + `site.contactEmail` on every route; no phone text renders while `site.phone` is null. Commit `feat(layout): add footer with site map and contact link`.

### Task 2.5: submission block, sticky bar and schedule script

**Files:** `src/components/{SubmissionBlock,ExternalAction,LocalDate}.astro`, `src/components/layout/StickySubmitBar.astro`, `src/scripts/schedule.ts`, `tests/e2e/schedule.spec.ts`.

**Home phone behaviour (26 Nov 2026):** below 960 px Home renders H1, then the SubmissionBlock, then the organizers sentence and facts; the sticky bar on Home is hidden while the block is on screen or below it (IntersectionObserver in an external script, inside the JS budget) and always shown without JavaScript. e2e: at 360 px the first screen shows the block and no bar; after scrolling past the block the bar is visible; with JavaScript off the bar is visible.

**Interfaces:**
- `ExternalAction` props `{ href: string; label: string; variant: 'primary' | 'on-navy' | 'secondary' }`: asserts `isAllowedUrl` at build and renders a plain button link, with no caption (V21).
- `SubmissionBlock` props `{ variant: 'full' | 'compact' }`: navy, 8 px radius, no shadow, no pill, no display number. Renders one status sentence per `PanelState` with `data-panel-state`, all but the build-time state `hidden`; the open sentence ends with `<span data-days-until="2027-01-12" data-forms='…json…'>` in body size that stays empty in HTML (no-JS shows the absolute date only), then the primary button "Submit an abstract" and one text link.
- `schedule.ts` (≤ 1 KB minified): imports `panelState`, `daysUntil`, `pluralForm`; on load it unhides the current status sentence, fills each `data-days-until` span as "(N days left)" (P4 string at 0) and toggles `[data-show-from]`/`[data-show-until]` elements through `isShown`.
- [ ] **Step 1: failing e2e** with `page.clock.setFixedTime`: 1 Dec 2026 (Beirut) → open state, Arabic text contains `42 يومًا متبقيًا` at body font size; 12 Jan 2027 12:00 Beirut → P4 string; `timezoneId: 'America/Los_Angeles'` at 12 Jan 2027 14:30 local → `awaiting-decision` (review focus 2); `javaScriptEnabled: false` → absolute deadline visible and no empty countdown element (review focus 3); at 360 px the sticky bar's link goes to the Submit page on every route, and at 1280 px the nav's Submit item does (the block's own button is the one that goes to `submissionUrl()`).
- [ ] **Step 2–4:** red, implement, green. Check the script size in `dist/_astro/*.js` (≤ 1 KB for schedule).
- [ ] **Step 5:** commit `feat(submission): add submission block, sticky bar and Beirut-time schedule script`.

### Task 2.6: verify the shell

- [ ] Playwright screenshots of a placeholder page at 360/768/1280/1920 × AR/EN × Chromium/WebKit; reflow at 320 px and 200% zoom (`scrollWidth <= clientWidth`); compare header and footer with the approved mocks in `docs/design/mocks/`, minus the V21 removals listed in its REPORT.md.
- [ ] Rulebook §5 checks on the shell (zero hits to pass); `/impeccable critique` on the shell; fix what matters. `/code-review`, `/security-review`; PR "Milestone 2: layout shell"; report; merge on OK.

## Milestone 3: Home (branch `feat/home`)

### Task 3.1: content schemas and the first content files

**Files:** `src/content.config.ts`, `src/content/dates.yaml`, `src/content/pages/{ar,en}/{home,call-for-papers}.yaml`, `tests/unit/content.test.ts`.

- `dates` collection (`file()` loader): `{ id: 'abstract-deadline' | 'decision' | 'full-paper-deadline' | 'program' | 'conference', date: isoDate, end?: isoDate, label: { ar, en, fr? } }`, values from v4: 2027-01-12, 2027-01-25, 2027-03-01, 2027-03-11, 2027-03-17 → 2027-03-18. `isoDate` = Zod string regex plus a real-calendar refinement.
- `pages` collection (`glob()` over `pages/**/*.yaml`): `z.discriminatedUnion('page', [...])`, one schema per page; every file has `page`, `title`, `description` (≤ 155 characters), `updated` (isoDate). Call-for-papers holds the shared lists (themes with `id` 1–6, `title`, `topics[]`; objectives[6]; conditions[6]; abstract rules[6]; fees, review, publication), which Home and Submit read.
- Build-time parity check: every page id exists in `ar` and `en`, and theme ids and counts match between locales.
- [ ] Content extraction from v4 `#intro … #contact` (Arabic) and `#en-*` (English) into the YAML, verbatim, by a subagent with this checklist: no rewriting, no invented facts, Latin committee spellings left for milestone 6. Spot-check every list count against v4 and the themes scans.
- [ ] Commit `feat(content): add content schemas, key dates and call-for-papers content from v4`.

### Task 3.2: Home components

**Files:** `src/components/{DefinitionList,ThemeList,DatesTable,Notice,TbaParagraph,LastUpdated}.astro`.

- `DefinitionList` `{ items: { term, value }[] }`: a `<dl>` for the hero facts (Date / Venue / Fees / Paper languages), no icons.
- `ThemeList` `{ themes, locale }`: a `<ul>` of native `<details>`, one column at every width; each summary is the official ordinal and title from v4 («المحور الأول: …» / "Theme 1: …"), each body the full sub-topic list; forced open in print.
- `DatesTable` `{ dates, locale }`: a `<table>` with `<th scope="col">` Date / What happens and `<time>` cells; the next milestone's row bold with the visible word "next", from `daysUntil` at build plus `data-show-*` hooks for the client.
- `Notice` `{ bordered?: boolean }`: a plain paragraph (key clause in `<strong>`), or a full 1 px `--line` box with 8 px radius when `bordered`; no side stripe, no tint. `TbaParagraph` `{ what, when?: string }`: one plain paragraph with the date or "once confirmed", then the contact email as a `mailto:` link; no card, pill or dashed border. `LastUpdated` (`updated` date via `formatDate`).
- [ ] Commit `feat(components): add definition list, theme list, dates table, notice and to-be-announced paragraph`.

### Task 3.3: Home view

**Files:** `src/views/Home.astro`, `src/components/JsonLd.astro` (schema.org `Event` per seo-and-social.md).

- Sections 1–6 exactly as page-specs Home: hero (H1 title with the official subtitle on its own line in the same heading, organizers and patronage sentence in body colour, `DefinitionList` facts; title side first in reading order) beside the `SubmissionBlock` `full`; central question in Naskh / Plex Serif quote; `ThemeList`; key dates `DatesTable` with the publication notice and the abstract-length sentence; attending as 2 paragraphs with text links. No eyebrows, no icons on facts, no to-be-announced items on Home.
- [ ] Commit `feat(home): build Arabic and English home pages`.

### Task 3.4: verify Home

- [ ] Screenshots at the four widths × AR/EN × two engines against the approved mocks `docs/design/mocks/home-{ar,en}-1280.jpg` and `home-{ar,en}-360.jpg`; fix differences that aren't deliberate.
- [ ] Rulebook §5 checks on Home (rulebook pass with zero hits, zoom-out, logo-swap, value inventory, side-by-side with 2 reference sites); results in the PR description.
- [ ] Chrome DevTools MCP Lighthouse (mobile) on `/ar/` and `/en/`: budgets met, LCP ≤ 2.5 s; axe zero; `/impeccable critique` and `/impeccable audit` on Home, fix what matters.
- [ ] `/code-review`, `/security-review`; PR "Milestone 3: Home"; report with screenshots; merge on OK.

## Milestone 4: call for papers, Submit, Dates (branch `feat/call-for-papers`)

### Task 4.1: call for papers view

**Files:** `src/views/CallForPapers.astro`, `src/components/{Verse,LegalArticles,OnThisPage}.astro`.

- Sections 1–10 from page-specs. Themes: `<section id="theme-N">` on desktop; below 960 px each theme is a `<details>`, open only when the URL hash targets it (the schedule script's tiny hash handler, or `open` on theme 1 when no hash). Conditions as LegalArticles, the legal number inline as each item's own opening text («المادة الأولى.» / "Article 1."), not a label above. No arrows on links; the CTA block is the button and one text link, with no caption. Side column ≥ 960 px: sticky compact submission block + "On this page" anchors.
- [ ] e2e: `/call-for-papers/#theme-4` at 360 px opens theme 4 only; all six anchors resolve. Commit `feat(cfp): build the call for papers pages`.

### Task 4.2: Submit view

**Files:** `src/views/Submit.astro`.

- "Before you start" as a plain bulleted list (no tick icons), steps as a plain `<ol>` selected by `site.submission.system` (both lists in the content file), "Where your data goes" note linking `links.microsoftPrivacy`, threat model T2's security note ("This website never asks for a password. Submit only through the form linked on this page, on {domain}, and ignore emails that ask you to submit anywhere else.", `{domain}` from `domainOf(submissionUrl())`), full-paper `TbaParagraph` (until 25 Jan 2027 via `data-show-until`), the CMT acknowledgement in English with `lang="en"` on both locales, rendered only when the system is `cmt`; help line with the contact email.
- [ ] Test: a build with `SUBMISSION_SYSTEM=cmt` and no CMT link fails with the `submissionUrl()` message; with a CMT link on the allowlist it shows the CMT steps and the acknowledgement. Commit `feat(submit): build submit pages with the forms/CMT switch`.

### Task 4.3: Dates view

- [ ] H1, Beirut-time intro, `DatesTable` (not a timeline), the v4 note; commit `feat(dates): build key dates pages`.

### Task 4.4: verify

- [ ] Same verification set as Task 3.4 for the three pages. PR "Milestone 4"; report; merge on OK.

## Milestone 5: single-file fallback (branch `feat/single-file-fallback`)

Start by asking the owner what the file must contain: the existing demo holds the whole call in both languages, so a Home-only file would remove content that is live today. Recommendation: **one file per language, each with the Home sections followed by the full call for papers, Submit steps and dates, with in-page anchors instead of links to pages that don't exist on WordPress**; the two files link to each other by file name, since both upload to the same month folder.

### Task 5.1: builder

**Files:** `scripts/build-single.ts`, `src/views/SingleFile.astro`, `docs/runbooks/fallback-upload.md`.

- `pnpm build:single`: builds with `SINGLE_FILE=1` (`inlineStylesheets: 'always'`, scripts inlined), inlines the mark and seal as SVG/data URIs and the fonts as `data:` URIs, rewrites the CSP (`font-src data:`, `img-src data:`, hashes for the inlined script and style), and writes `dist-single/hai2027-ar.html` and `hai2027-en.html`. Prints each file's size.
- [x] Tests: `checkHtml` passes on both files (allowlist, CSP coverage); Playwright opens each through a static server at a fake `/wp-content/uploads/2026/12/` path: no request leaves the file, the countdown works, axe is clean.
- [x] Runbook: upload steps, checksum, how to replace later. PR "Milestone 5"; report; merge on OK.

## Milestone 6: remaining pages (branch `feat/remaining-pages`)

- [ ] **Task 6.1: Committees.** `src/content/people.yaml` (`{ role: {ar,en}, name: {ar, en} }`, v4 English spellings, Media Committee correction only after O5 is confirmed); desktop `<table>` with `<th scope="row">`, phones `<dl>`; scientific committees `TbaParagraph`.
- [ ] **Task 6.2: Program, Keynotes, Partners.** `TbaParagraph` with the page-specs sentences (Program: "published on 11 March 2027"); Partners shows v4 §partnerships bullets 2–4 as text.
- [ ] **Task 6.3: Venue, Attend, Contact, 404.** Venue with `#remote` (v4 participation rule) and the map link (`ExternalAction`, `links.venueMap`); Attend reads `site.registrationOpen` and `links.attendeeForm` (`TbaParagraph` now); Contact with the email as a `mailto:` link only (no copy button), postal address, phone only when `site.phone` is set; bilingual `404.astro`.
- [ ] **Task 6.4: content-change runbook** `docs/runbooks/content-change.md` (branch → one content file → PR with the organizer's approval quoted → CI → review → merge → deploy per the deploy runbook, written once O1 is answered).
- [ ] **Task 6.5: verify** (Task 3.4 set over all new pages). PR "Milestone 6"; report; merge on OK.

## Milestone 7: share cards, print, SEO (branch `feat/share-print-seo`)

- [x] **Task 7.1: share cards.** `scripts/og-cards.ts` renders one HTML template per language in Chromium (Arabic needs real shaping, which librsvg lacks) (navy, mark, title in the display faces, dates, "IUL · Wardaniyeh", 1000 × 500 safe area; gold only inside the mark) to 1200 × 630 PNG with sharp; output committed to `public/og/`; test: each ≤ 300 KB. Open Graph and Twitter tags in `BaseLayout`.
- [x] **Task 7.2: sitemap and icons.** `@astrojs/sitemap` with i18n alternates; favicons and a minimal manifest from the logo kit; no service worker.
- [x] **Task 7.3: print.** `@media print` section per print.md; Playwright `page.pdf` of the Arabic call → 4–6 A4 pages, every `<details>` open, no theme split across pages (checked by eye on the PDF).
- [ ] **Task 7.4: visual goldens.** `toHaveScreenshot` for every route at the four widths in both engines, generated on Linux by a `workflow_dispatch` job and committed. *(Spec, config and `visual.yml` in place; the first goldens are committed once the workflow can run from `main`, since GitHub only offers a dispatch workflow that exists on the default branch.)*
- [x] **Task 7.5: release audit.** `/security-review` over the whole codebase (not just the diff) against the threat model; Lighthouse on every route; manual keyboard pass; `/impeccable audit` site-wide; rulebook §5 checks on every page. Tag `v0.1.0`; CI attaches `dist.zip` and its SHA-256 to the release. PR "Milestone 7"; report; merge on OK. *(Audit done 2 Dec 2026, in the milestone 7 PR; the `v0.1.0` tag and release wait for the owner.)*

## Waiting on the organizers (not blocking)

- **French page** (O2): add `src/content/fr/call-for-papers.yaml` (call-for-papers schema), a `fr` view, set `FR_PUBLISHED = true`; one PR when the text arrives.
- **Deploy and rollback runbooks** (O1): written when IUL IT answers.
- O3 photos and vector seal, O4/O5 spellings, O6 phone, O7 attendee form, O8 guidelines and program, O9 keynotes and partners, O10 seal guidelines: each is a content-only PR into the existing states.
