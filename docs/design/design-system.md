# Design system

Direction: **scholarly editorial**. A printed call for papers made digital: warm paper ground, navy ink, typographic hierarchy doing the work, one dark submission panel as the only loud object on a page.

Visual reference (approved by B2 on 25 Nov 2026; both languages, both themes): [HAI 2027 Visual Direction](https://claude.ai/artifact/XiC4fvMpTbHu1ePf42CTmS). Screenshots in [`mocks/`](mocks/): `style-tile.jpg`, `home-ar-desktop.jpg`, `home-en-desktop.jpg`, `home-ar-mobile.jpg`. The mock is a reference for look and structure; production code follows these docs, not the mock's HTML.

Precedence when this document is silent: the logo kit (`hai2027-v2-logo-kit`), then the [Starwind UI](https://starwind.dev) defaults, then the reference artifact.

## 1. Brand foundations

### Relationship to IUL's brand: endorsed sub-brand

Decision (approved by B2, 25 Nov 2026): the conference is an **endorsed sub-brand** of the Islamic University of Lebanon. It keeps its own identity, and the university's ownership is visible on every page.

- **Own identity:** the "Quill & Circuit" logo kit was approved by the organizers. Its navy, teal and gold and its Kufi/Inter lettering drive the site. A conference with its own mark is easier to recognise in calls, share cards and printed material than one dressed only in the university's look.
- **University endorsement, in four places:**
  1. The IUL seal comes **first** in the header, before the conference mark.
  2. The official strip on every page names the `iul.edu.lb` domain.
  3. The footer carries the university's name and copyright.
  4. The site is served from `iul.edu.lb/conferences/hai2027/`.
- **Colour kinship, not identity:** the conference navy (`#0F2A47`) is in the same blue family as the IUL seal's blue but is not the same colour. The two sit side by side without clashing, and the conference does not pretend to be the university's main site.
- **Seal usage:** the seal is used as supplied, never recoloured, cropped or redrawn. If IUL has brand guidelines for the seal (clear space, minimum size, approved colour versions), the header and footer must follow them (PRD O10).

- **Logo:** "Quill & Circuit": a quill-leaf (humanity, writing) and circuit traces (AI) rising from an open book, with a gold sun-dot (the human core). Kit: `Artifcats/brand/hai2027-v2-logo-kit/`.
- **On the site the header uses the 2.3 KB mark SVG plus live text**, not the full lockups: those are 145–170 KB each because their letters are outlined paths, which would break the performance budget, can't be translated, and aren't read by screen readers. Full lockups are for share cards, print and social media.
- **IUL seal** sits before the mark in the header (the conference belongs to the university). Raster today; vector requested (PRD O3).
- **Tagline** (from the Arabic stacked logo): «معرفة تتجدّد… وإنسانية تقود». Used once, in the footer of the Arabic site; no English tagline is invented.
- **Voice:** formal, plain, specific. Arabic follows Modern Standard Arabic as in v4. English avoids marketing tone; it reads like a university announcement.

## 2. Colour

Brand colours come from the logo. Every text pair was measured (WCAG 2.2 relative luminance). Ratios against paper `#FAF8F3` unless stated.

| Token | Light | Role | Why | Contrast |
|---|---|---|---|---|
| `--paper` | `#FAF8F3` | Page background | Slightly warm white: pairs with the gold, reads like paper, less glare than pure white for long reading | — |
| `--surface` | `#FFFFFF` | Cards, header, alternate sections | Lifts content off paper without shadows | — |
| `--tint` | `#F1F4F6` | Official strip, hover, closed pill | Navy-biased neutral | — |
| `--ink` | `#17242E` | Body text | Softer than black, less halation | 14.9:1 |
| `--heading` / `--navy` | `#0F2A47` | Headings, submission panel, footer | Logo ink | 13.7:1 (14.6 on white) |
| `--muted` | `#5B6B78` | Secondary text, captions | | 5.2:1 |
| `--action` | `#0B7166` | Buttons, links, focus ring | The only colour that means "act". Logo teal darkened to pass AA for small text | 5.6:1; white on it 5.9:1 |
| `--action-hover` | `#0F2A47` | Hover/pressed action | Moves toward ink, stays AA | white on it 14.6:1 |
| `--teal` | `#0E8C7F` | Icons, linework, bullets | Logo teal; **graphics and ≥ 24 px text only** | 3.9:1 |
| `--action-on-navy` | `#4FC3B3` | Primary button on navy | | 6.8:1 on navy; navy text on it 6.8:1 |
| `--gold` | `#C9A24A` | Sun-dot, current-milestone dot, eyebrow dot, nav underline, notice rule | The mark's "human core". **Never text on light grounds.** Keep under ~5% of a page | 2.3:1 (decorative only); 6.1:1 on navy |
| `--gold-text` | `#8C6A1C` | Gold-coloured text: theme ordinals, eyebrows, step numbers | | 4.7:1; 4.6:1 on gold wash |
| `--gold-on-navy` | `#D9B866` | Gold accents on navy | | 7.6:1 on navy |
| `--teal-wash` | `#E7F4F2` | "Open" pill background | | `--action` on it 5.2:1 |
| `--gold-wash` | `#FBF5E6` | Notices, "to be announced" pill | | `--gold-text` on it 4.6:1 |
| `--line` | `#DCE3E8` | Hairlines, card borders | Decorative; meaning never depends on it | — |
| `--line-strong` | `#B9C4CC` | Secondary button border, timeline dots | Visible boundary for controls | 1.7:1 (decorative; the button is identified by its text label, which meets 4.5:1) |
| `--focus` | `#0B7166` | Focus outline | Was gold in v4 (2.3:1, fails the 3:1 focus minimum) | 5.6:1 |

**Dark theme** (follows `prefers-color-scheme`; no toggle on the site): paper `#0B1726`, surface `#10213A`, tint `#0E1D31`, ink `#E3E9EE`, heading `#F2F5F8`, muted `#A3B1BD`, action `#4FC3B3` with text `#0B1726`, gold and gold-text `#D9B866`, line `#22364F`, line-strong `#3A5270`, focus `#4FC3B3`. The submission panel stays navy (`#132B47`) so it is still the one distinct object. All dark pairs ≥ 4.5:1 for text.

Change from the kit's `hai2027-brand-tokens.css`: brand colours unchanged; added paper, surface, tint, dark theme, washes, and moved focus from gold to teal-700.

Semantic colours (success/error) are not needed: the site has no forms. Status uses the action, gold and muted families plus words.

## 3. Typography

| Role | Arabic | Latin (EN, FR) | Weights | Why |
|---|---|---|---|---|
| Display: headings, navigation, buttons, labels | **Noto Kufi Arabic** | **Inter** | 500, 600, 700 | Both are the logo's own faces, so the site and logo speak with one voice |
| Text: reading | **Noto Naskh Arabic** | **Source Serif 4** | 400, 600 (+ italic 400 Latin for quotes) | Naskh is the book and statute hand that Arabic-literature and law readers read every day; Kufi tires the eye over a long call. Source Serif mirrors that role for Latin: a book face for reading, a geometric sans for structure. |
| Numerals | Inter, tabular | Inter, tabular | 600–700 | Western digits in both languages, aligned in countdowns and tables |

All four are open-source (SIL OFL), actively maintained (Google Fonts / Adobe), and available on Fontsource for self-hosting ([ADR 0004](../architecture/adr/0004-font-hosting.md)).

Scale (ratio 1.25, root 16 px):

| Step | Size | Arabic use | Latin use |
|---|---|---|---|
| Display | `clamp(2.1rem, 1.2rem + 3.6vw, 3.6rem)` | H1 Kufi 700 / lh 1.45 | H1 Inter 700 / lh 1.08 / −0.022 em |
| H2 | `clamp(1.6rem, 1.2rem + 1.4vw, 2.2rem)` | Kufi 700 / lh 1.5 | Inter 700 / lh 1.15 / −0.015 em |
| H3 | 1.1875–1.25rem | Kufi 600 / lh 1.55 | Inter 600 / lh 1.3 |
| Lead / quote | `clamp(1.4rem, 1.1rem + 1.3vw, 2.05rem)` | Naskh 600 / lh 1.85 | Source Serif italic 400 / lh 1.45 |
| Body | AR 1.1875rem (19 px) / EN 1.125rem (18 px) | Naskh 400 / lh 1.9 | Source Serif 400 / lh 1.6 |
| Small | 0.875rem | Kufi 500 | Inter 500 |
| Eyebrow | 0.875rem AR / 0.78rem EN | Kufi 600, gold-text | Inter 600, uppercase, +0.08 em |

Rules: headings `text-wrap: balance`; reading width ≤ 65 characters; no letter-spacing on Arabic; no Arabic italic; no all-caps outside Latin eyebrows.

## 4. Space, grid, shape, depth, motion

- **Spacing:** 4 px base: 4, 8, 12, 16, 24, 32, 48, 64, 96. Sections 64 px apart on phones, 96 px from 960 px. Siblings use flex/grid `gap`, not margins.
- **Grid:** 1200 px max content width, 12 columns, 16 px gutters on phones, 32 px from 768 px. Breakpoints in [responsive.md](../ux/responsive.md).
- **Radii:** 4 px (small controls), 8 px (buttons, cards), 14 px (submission panel only), pill (status). Restrained on purpose: academic, not app-like.
- **Elevation:** level 0 (flat, borders separate cards); level 1 `0 1px 2px / 0 2px 8px` navy at 5–6% (menus); level 2 `0 12px 32px` navy at 16% (submission panel only).
- **Motion:** 180 ms `cubic-bezier(.2,.7,.2,1)` for colour and a 1 px press on buttons; menus fade in 120 ms. Nothing moves on scroll, nothing loops, no preloader. Under `prefers-reduced-motion` everything is instant. Principle: motion only confirms an action the visitor took.

## 5. Iconography: Tabler Icons

One library: **[Tabler Icons](https://tabler.io/icons)** (MIT, 5,000+ icons, actively maintained, 24 px grid, 2 px stroke rendered at 1.75 for our sizes). It is the set Starwind UI already uses, so components and pages never mix styles. Icons are inlined as SVG at build time through `@tabler/icons` (no icon font, no CDN, no runtime).

| Use | Icon |
|---|---|
| Dates, deadlines | `calendar-event`, `calendar-clock` |
| Venue | `map-pin`, `building` |
| Submit / download | `file-upload`, `file-download` |
| Free participation, registration | `ticket` |
| Languages | `world` |
| Remote (Zoom) | `video` |
| Keynotes | `microphone` |
| Committees | `users-group` |
| Partners | `school` |
| Contact | `mail` |
| Official-site strip | `shield-check` |
| Print | `printer` |
| Menu, disclosure | `menu-2`, `chevron-down` |
| Forward / back | `arrow-left` (forward in Arabic; mirrored in LTR) |

Rules: icons sit beside text that carries the meaning (`aria-hidden`); size 1.25 em; colour `--teal` for facts, `currentColor` inside buttons. **The six themes use their ordinal names, not icons**: there is no honest single icon for "values and identity", and authors cite themes by number.

## 6. Components

Base: **[Starwind UI](https://starwind.dev)**, an Astro-native, Tailwind v4 library modelled on shadcn/ui. Components are copied into `src/components/starwind/` by its CLI, so we own and review the code; its token names (`--primary`, `--border`, …) are mapped to ours in one theme file. Behaviour comes from native HTML wherever HTML has it. See [ADR 0003](../architecture/adr/0003-components-and-icons.md).

| Component | Built from | States / variants | Notes |
|---|---|---|---|
| Button | Starwind `Button` (rendered as `<a>` for links) | primary (teal), secondary (outline), on-navy (teal light); hover, pressed, focus | Min height 48 px; one primary per view |
| ExternalAction | Button + caption | — | Always shows "Opens … on **{domain}**"; domain derived from the URL, not typed by hand |
| Status pill | Starwind `Badge` | open, to be announced, closed, next | Dot + word |
| Card | Starwind `Card` | default, "to be announced" (dashed) | Border, no shadow |
| Notice | Starwind `Alert` | info (gold wash, start border) | Publication caveat, remote rule |
| Accordion | native `<details>` styled like Starwind `Accordion` | closed, open | Themes on phones; forced open in print |
| Table | Starwind `Table` | — | Program; committee on desktop |
| Mobile menu | native `<dialog>` styled like Starwind `Sheet` | — | Focus trap and Esc from the platform |
| Disclosure nav | APG disclosure pattern (our component) | collapsed, expanded | No hover-open |
| SiteHeader, OfficialStrip, LanguageLinks, SiteFooter | ours | current page | |
| SubmissionPanel | ours | open, closed, next-milestone; full (hero) and compact (side, sticky bar) | The one bold object |
| ThemeCard | ours | — | Ordinal label in gold-text |
| Steps | ours (`<ol>`) | — | Numbers in gold-text |
| Timeline | ours (`<ol>` + `<time>`) | done, next, upcoming; horizontal ≥ 900 px | |
| LegalArticles | ours (`<ol>`) | — | "المادة الأولى / Article 1" labels |
| Verse | ours (`<figure>`) | — | Al-Mutanabbi on Call for papers |
| CopyText | ours | idle, copied | Email; falls back to selecting text |

## 7. Imagery and illustration

- **Photography:** real photos only: the Wardaniyeh campus and past IUL conferences (PRD O3). People shown as a community (ACSS does this well), not stock. Text always beside or below a photo, never on top. Landscape 3:2 or 16:9, AVIF/WebP, ≤ 120 KB each at 1600 px.
- **Illustration:** the logo's own circuit-trace linework, drawn thin (2 px) in `--teal` at low opacity, used sparingly as a divider or card corner, plus the gold sun-dot. Nothing else.
- **Never:** stock "AI" imagery (glowing brains, robots, particles, blue circuit boards), photos with text overlaid, carousels, autoplay video, decorative emoji.
- **Share cards:** see [seo-and-social.md](../ux/seo-and-social.md).
