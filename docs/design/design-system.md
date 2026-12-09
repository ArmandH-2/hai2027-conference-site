# Design system

Direction: **scholarly editorial**. A printed call for papers made digital: warm paper ground, navy ink, typographic hierarchy doing the work, one dark submission block as the only loud object on a page.

**Binding rules.** [`anti-slop-rules.md`](anti-slop-rules.md) is binding for every design, copy and code change on this site. If this document and the rulebook disagree, the rulebook wins, and this document is corrected in the same PR.

**Approved mocks (26 Nov 2026).** [`mocks/`](mocks/) holds the approved screenshots of the Arabic and English Home (360 and 1280 px, light and dark) and the style tile, with [`mocks/REPORT.md`](mocks/REPORT.md) listing every check they passed. The 25 Nov mocks failed the rulebook ([audit](anti-slop-audit-2026-11-26.md)) and were replaced. Production code follows these docs, not the mock HTML.

Precedence when this document is silent: the rulebook, then the logo kit (`hai2027-v2-logo-kit`).

## 1. Brand foundations

### Relationship to IUL's brand: endorsed sub-brand

Decision (approved by B2, 25 Nov 2026): the conference is an **endorsed sub-brand** of the Islamic University of Lebanon. It keeps its own identity, and the university's ownership is visible on every page.

- **Own identity:** the "Quill & Circuit" logo kit was approved by the organizers. Its navy and teal set the site palette, its gold stays inside the mark, and its typography lives on in the lockups used for print and social media (the site itself sets text in IBM Plex, §3). A conference with its own mark is easier to recognise in calls, share cards and printed material than one dressed only in the university's look.
- **University endorsement, in three places:**
  1. The IUL seal comes **first** in the header, before the conference mark.
  2. The footer carries the university's name and copyright.
  3. The site is served from `iul.edu.lb/conferences/hai2027/`, which the browser's address bar shows on every page.

  An "official website" strip was dropped on 26 Nov 2026 (rulebook V21): a clone copies such a sentence word for word, so it proves nothing. The address bar and the organizers' announcements carry that job ([threat model T2](../architecture/threat-model.md)).
- **Colour kinship, not identity:** the conference navy (`#0F2A47`) is in the same blue family as the IUL seal's blue but is not the same colour. The two sit side by side without clashing, and the conference does not pretend to be the university's main site.
- **Seal usage:** the seal is used as supplied, never recoloured, cropped or redrawn. If IUL has brand guidelines for the seal (clear space, minimum size, approved colour versions), the header and footer must follow them (PRD O10).
- **Seal on dark backgrounds (interim, 26 Nov 2026):** the supplied JPEG has a white square background, so the header clips it to its own disc in CSS (`clip-path: circle(46% at 50% 49.4%)`, measured on the 447 px source so no white ring shows at 1x or 2x). The image file itself is not changed. The official vector or transparent file replaces it when IUL supplies it (PRD O3, O10).

- **Logo:** "Quill & Circuit": a quill-leaf (humanity, writing) and circuit traces (AI) rising from an open book, with a gold sun-dot (the human core). Kit: `Artifcats/brand/hai2027-v2-logo-kit/`.
- **On the site the header uses the 2.3 KB mark SVG plus live text**, not the full lockups: those are 145–170 KB each because their letters are outlined paths, which would break the performance budget, can't be translated, and aren't read by screen readers. Full lockups are for share cards, print and social media.
- **IUL seal** sits before the mark in the header (the conference belongs to the university). Raster today; vector requested (PRD O3).
- **Tagline** (from the Arabic stacked logo): «معرفة تتجدّد… وإنسانية تقود». Used once, in the footer of the Arabic site; no English tagline is invented.
- **Voice:** formal, plain, specific. Arabic follows Modern Standard Arabic as in v4. English avoids marketing tone; it reads like a university announcement. Copy rules: rulebook §4.

## 2. Colour

Brand colours come from the logo. Every text pair was measured (WCAG 2.2 relative luminance). Ratios against paper `#F3F7FC` unless stated.

Navy carries text and structure, `--action` is the one colour for everything clickable, and gold appears only inside the logo and seal context (rulebook §3). No second accent colour.

| Token | Light | Role | Why | Contrast |
|---|---|---|---|---|
| `--paper` | `#F3F7FC` | Page background | Near-white tinted toward the logo navy (OKLCH 0.975 / 0.008 / 252): less glare than pure white for long reading, and the hue comes from the brand. Replaced the warm off-white `#FAF8F3` on 3 Dec 2026: cream paper is the most recognised generated look (Impeccable and Hallmark both flag it) | n/a |
| `--surface` | `#FFFFFF` | Header, menu dialog | Lifts the floating parts off paper | n/a |
| `--tint` | `#EAF0F6` | Hover background | One step darker than paper on the same navy hue (OKLCH 0.952 / 0.010 / 252) | n/a |
| `--ink` | `#17242E` | Body text | Softer than black, less halation | 14.7:1 |
| `--heading` / `--navy` | `#0F2A47` | Headings, submission block, footer | Logo ink | 13.5:1 (14.6 on white) |
| `--muted` | `#5B6B78` | Metadata a reader can skip ("Last updated") | Rulebook V16: never for anything the reader needs | 5.1:1 (4.8:1 on tint) |
| `--action` | `#0B7166` | Buttons, links, current-page underline | The only colour that means "act". Logo teal darkened to pass AA for small text | 5.6:1; white on it 5.9:1 |
| `--action-hover` | `#0F2A47` | Hover/pressed action | Moves toward ink, stays AA | white on it 14.6:1 |
| `--action-on-navy` | `#4FC3B3` | Primary button on navy | | 6.8:1 on navy; navy text on it 6.8:1 |
| `--on-navy` | `#FFFFFF` (dark: `#FFFFFF`) | Text on navy surfaces (submission block, footer) | Named so no component hard-codes white | 14.6:1 on `#0F2A47`; 14.3:1 on the dark block `#132B47` |
| `--on-action` | `#FFFFFF` (dark: `#0B1726`) | Text on `--action` (filled buttons) | The dark theme's action colour is light, so its text flips to dark | 5.9:1 on `#0B7166`; dark: 8.4:1 on `#4FC3B3` |
| `--gold` | `#C9A24A` | The sun-dot inside the mark, nothing else | The mark's "human core". The SVG carries it as supplied; no CSS rule outside the logo uses it | decorative only, never text |
| `--gold-on-navy` | `#D9B866` | The sun-dot when the mark sits on navy or the dark theme | Same rule | decorative only, never text |
| `--line` | `#DCE3E8` | Hairlines, table rules, the bordered notice box | Decorative; meaning never depends on it | n/a |
| `--line-strong` | `#B9C4CC` | Secondary button border | Visible boundary for controls | 1.7:1 (decorative; the button is identified by its text label, which meets 4.5:1) |
| `--focus` | `#0B7166` | Focus outline | Was gold in v4 (2.3:1, fails the 3:1 focus minimum) | 5.6:1 |

**Current page in the navigation:** `aria-current="page"` plus a 2 px underline in `--action`. It is the same colour as every other link, so no new colour enters the header.

**Dark theme** (follows `prefers-color-scheme`; no toggle on the site): paper `#0B1726`, surface `#10213A`, tint `#0E1D31`, ink `#E3E9EE`, heading `#F2F5F8`, muted `#A3B1BD`, action `#4FC3B3` with text `#0B1726`, action hover `#F2F5F8` (16.5:1 on paper, 15.5:1 on tint; `#0B1726` text on it 16.5:1), gold (mark only) `#D9B866`, line `#22364F`, line-strong `#3A5270`, focus `#4FC3B3`. The submission block stays navy (`#132B47`) so it is still the one distinct object; `--on-navy` and `--action-on-navy` keep their light values on it. All dark pairs ≥ 4.5:1 for text.

Change from the kit's `hai2027-brand-tokens.css`: brand colours unchanged; added paper, surface, tint and the dark theme, and moved focus from gold to teal-700. Removed on 26 Nov 2026 because their only jobs were patterns the rulebook bans: `--gold-text` (eyebrows, step numbers, theme ordinals), `--teal-wash` (the "open" pill), `--gold-wash` (notices and the "to be announced" pill) and `--teal` (fact icons, decorative linework and bullets).

Semantic colours (success/error) are not needed: the site has no forms. Status is written as a sentence; colour never carries it.

## 3. Typography

| Role | Arabic | Latin (EN, FR) | Weights | Why |
|---|---|---|---|---|
| Display: headings, navigation, buttons, labels | **IBM Plex Sans Arabic** | **IBM Plex Sans** | 600, 700 (Latin 500 for small labels) | One family drawn for both scripts: Plex Sans Arabic was designed alongside Plex Sans, so Arabic and Latin share proportions and stroke weight. The rulebook asks every family for a reason beyond "it's common"; this is that reason. |
| Text: reading | **Noto Naskh Arabic** | **IBM Plex Serif** | 400, 600 (+ italic 400 Latin for quotes) | Naskh is the book and statute hand that Arabic-literature and law readers read every day; a sans tires the eye over a long call. Plex Serif is Plex's own reading face, so Latin pages stay within one family. |
| Numerals | IBM Plex Sans, tabular | IBM Plex Sans, tabular | 400–700 | Western digits in both languages, aligned in tables |

Decided 26 Nov 2026 (open question 1 in the [audit](anti-slop-audit-2026-11-26.md)): IBM Plex replaces Noto Kufi Arabic and Inter. The logo lockups keep their outlined lettering; on screen the header uses the letter-free mark plus live text, so no page mixes the two. Share cards are generated in Plex.

All four families (Plex Sans Arabic, Plex Sans, Plex Serif, Noto Naskh Arabic) are open source (SIL OFL), actively maintained (IBM for Plex, Google for Noto), and available on Fontsource for self-hosting ([ADR 0004](../architecture/adr/0004-font-hosting.md)).

Font stacks (`--font-display`, `--font-reading` in the `:lang()` blocks of `tokens.css`): the web font, then its metric-matched fallback face (Arial or Times New Roman resized to the web font's width, see ADR 0004), then the generic family. The Arabic files hold only Arabic letters, so IBM Plex Sans follows both Arabic faces and draws the digits, Latin fragments and word spaces on Arabic pages; a Latin fragment tagged `lang="en"` or `lang="fr"` on an Arabic page also reads in Plex Sans, never Plex Serif. On Latin pages the «العربية» language link is set in the system font, so one word does not download Plex Sans Arabic.

Scale (ratio 1.25, root 16 px), 6 sizes per script:

| Step | Size | Arabic use | Latin use |
|---|---|---|---|
| Display | `clamp(2.1rem, 1.2rem + 3.6vw, 3.6rem)` | H1 Plex Sans Arabic 700 / lh 1.45 | H1 Plex Sans 700 / lh 1.1 / −0.01 em |
| H2 | `clamp(1.6rem, 1.2rem + 1.4vw, 2.2rem)` | Plex Sans Arabic 700 / lh 1.5 | Plex Sans 700 / lh 1.2 / −0.005 em |
| H3 | 1.1875–1.25rem | Plex Sans Arabic 600 / lh 1.55 | Plex Sans 600 / lh 1.3 |
| Lead / quote | `clamp(1.4rem, 1.1rem + 1.3vw, 2.05rem)` | Naskh 600 / lh 1.85 | Plex Serif italic 400 / lh 1.45 |
| Body | AR 1.1875rem (19 px) / EN 1.125rem (18 px) | Naskh 400 / lh 1.9 | Plex Serif 400 / lh 1.6 |
| Small | 0.875rem | Plex Sans Arabic 600 / lh 1.8 | Plex Sans 500 / lh 1.5 |

Line heights and the small-text weight are set per script (`--lh-*`, `--fw-small` in the `:lang()` blocks of `tokens.css`). Arabic gets about 0.3 more line height than Latin at every step because its letters reach further above and below the line and carry vowel marks there; small text keeps that gap (1.8 against 1.5), so a table header in Arabic is not cramped. Its weight follows the Small row: 600 in Arabic, 500 in Latin.

Rules: at most 7 sizes per script, all from this scale; headings `text-wrap: balance`; reading width: `58ch` for Latin (IBM Plex Serif's `ch` is wider than its letters, so `65ch` ran to about 86 characters in French), `42ch` for Arabic; no letter-spacing on Arabic; no Arabic italic; no all-caps and no wide letter-spacing anywhere (rulebook V20).

## 4. Space, grid, shape, depth, motion

- **Spacing:** 4 px base: 4, 8, 12, 16, 24, 32, 48, 64, 96. Sections 64 px apart on phones, 96 px from 960 px. Siblings use flex/grid `gap`, not margins. No one-off values.
- **Grid:** 1200 px max content width, 12 columns, 16 px gutters on phones, 32 px from 768 px. Breakpoints in [responsive.md](../ux/responsive.md).
- **Radii:** exactly 2 values. **4 px** for small controls (buttons, the menu button). **8 px** for surfaces (the submission block, the bordered notice box, the menu dialog). No pill radius anywhere.
- **Elevation:** none on in-page content; borders and space separate things. One shadow level, `0 1px 2px / 0 2px 8px` navy at 5–6%, only for things that float above the page: the menu dialog. The submission block has no shadow.
- **Motion:** 180 ms `cubic-bezier(.2,.7,.2,1)` for colour and a 1 px press on buttons; menus fade in 120 ms. Nothing moves on scroll, nothing loops, no preloader. Under `prefers-reduced-motion` everything is instant. Principle: motion only confirms an action the visitor took (rulebook V11).

## 5. Iconography: Tabler Icons

One library: **[Tabler Icons](https://tabler.io/icons)** (MIT, 5,000+ icons, actively maintained, 24 px grid, 2 px stroke rendered at 1.75 for our sizes). One set only, so pages never mix styles. Icons are inlined as SVG at build time through `@tabler/icons` (no icon font, no CDN, no runtime).

Icons appear only where they speed up recognition of an action (rulebook V9). Facts, headings and links get none.

| Action | Icon |
|---|---|
| Open the menu | `menu-2` |
| Disclosure state (`<details>`) | `chevron-down` |
| Close the menu dialog | `x` |
| Print, if a print action exists | `printer` |
| Download, if a download exists | `file-download` |

Rules: every icon sits beside a visible text label that carries the meaning, so the icon is `aria-hidden`; size 1.25 em; colour `currentColor`. No arrow glyphs on links or buttons (V8). **The six themes use their ordinal names, not icons**: there is no honest single icon for "values and identity", and authors cite themes by number.

## 6. Components

Base: native HTML elements styled with our tokens through Tailwind, and no component library ([ADR 0003](../architecture/adr/0003-components-and-icons.md), amended 26 Nov 2026). With pills, cards and alerts banned, a library would supply only a button and a table, and the shadcn-style defaults it brings are the look the rulebook exists to avoid. Behaviour comes from native HTML wherever HTML has it.

| Component | Built from | States / variants | Notes |
|---|---|---|---|
| Button | `<a>` for links, `<button>` for actions, our classes | primary (action), secondary (outline), on-navy (action-on-navy); hover, pressed, focus | Min height 48 px; one primary per view; no arrows |
| ExternalAction | Button | n/a | A plain button link to an external system. No caption under it (V21). At build it asserts the URL's hostname is on the allowlist, so a wrong link fails the build |
| SubmissionBlock | ours | open, closed, next milestone; full (Home) and compact (side column, sticky bar) | The page's one bold object. Navy, 8 px radius, no shadow. Contents in order: one status sentence (no days-left count), the primary button "Submit an abstract" / «تقديم ملخص», one text link. No pill, no display number, no caption under the button. |
| DefinitionList | ours (`<dl>`) | n/a | Hero facts: Date, Venue, Fees, Paper languages. Term in the display face, value in body colour at body size. No icons. |
| DatesTable | native `<table>` | next milestone | A real `<table>`: columns Date and What happens, `<th scope="col">`, each date in `<time datetime>`. The next milestone's row is bold and carries the visible word "next" («التالي») so the state does not rest on weight alone. Computed at build, updated by the schedule script. |
| ThemeList | ours (`<ul>` of native `<details>`) | closed, open | The 6 themes in one column at every width. Summary: the official ordinal and title (v4 wording, «المحور الأول: …» / "Theme 1: …"). Body: the full sub-topic list. Where the themes fold (Home; Call for papers on phones) one is open at a time: opening a theme closes the open one (shared `name` on the `<details>`), and the clicked heading stays where it was. Wide screens on Call for papers show all six open. The list stops at the reading measure, so each chevron sits by its title; sub-topic bullets are muted (as in every bulleted reading list). Forced open in print. |
| Notice | plain text | paragraph, bordered | A plain paragraph with the key clause in bold, or, when it must stand apart, a full 1 px `--line` border box with 8 px radius. No side stripe, no tint. Used for the publication caveat and the remote rule. |
| Not yet published | plain text | n/a | One sentence with the date, when the organizers gave one (Program). With no date there is no page (PRD D12). No card, no pill, no dashed border. |
| Accordion | native `<details>` | closed, open | ThemeList; themes on phones on Call for papers; forced open in print |
| Table | native `<table>` | n/a | DatesTable, Program, committee on desktop |
| Mobile menu | native `<dialog>`, full-height panel | n/a | Focus trap and Esc from the platform |
| SiteHeader, LanguageLinks, SiteFooter | ours | current page | Current page: 2 px `--action` underline plus `aria-current`. The language links sit in the header |
| LegalArticles | ours (`<ol>`, list markers off) | n/a | The legal number is the item's own opening text, inline: «المادة الأولى.» / "Article 1." Not a label above the item. |

Removed on 26 Nov 2026 (rulebook V1 to V7, V19): Status pill, Card, Notice with a side stripe, ThemeCard, Steps, Timeline, CopyText. Removed later the same day (V21): OfficialStrip and the domain caption under external buttons.

## 7. Imagery and illustration

- **Photography:** real photos only: the Wardaniyeh campus and past IUL conferences (PRD O3). People shown as a community (ACSS does this well), not stock. Text always beside or below a photo, never on top. Landscape 3:2 or 16:9, AVIF/WebP, ≤ 120 KB each at 1600 px.
- **Until real photos arrive, the site has no imagery.** Typography carries the page.
- **Illustration:** none. The circuit-trace linework and the gold sun-dot appear only inside the logo mark, never as dividers, corners or ornaments (rulebook V13).
- **Never:** stock "AI" imagery (glowing brains, robots, particles, blue circuit boards), photos with text overlaid, carousels, autoplay video, emoji.
- **Share cards:** see [seo-and-social.md](../ux/seo-and-social.md).
