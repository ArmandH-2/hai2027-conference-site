# Sitemap and navigation

## URL scheme

- Both languages have an explicit prefix: Arabic under `/ar/`, English under `/en/`. The single French page lives at `/fr/`. The site root `/` is a tiny redirect page to `/ar/` (see Language switch). Decided 26 Nov 2026 ([ADR 0002](../architecture/adr/0002-i18n-and-rtl.md), amendment).
- Every path below sits under the deploy base `/conferences/hai2027/` ([ADR 0006](../architecture/adr/0006-hosting-and-deploy.md)). Links are generated, never hand-written, so the base can change.
- **Slugs are English (ASCII) in both languages.** Arabic slugs become percent-encoded strings (`/%D8%A7%D9%84...`) when pasted into WhatsApp or email, which looks broken and suspicious. Page titles and headings carry the language; URLs stay readable.
- Trailing slash on every page (`/ar/dates/`), matching static-folder output (`ar/dates/index.html`) so any plain web server serves it.

## Sitemap

| Page | Arabic URL | English URL | Arabic title | Launch state |
|---|---|---|---|---|
| Home | `/ar/` | `/en/` | الرئيسية | Live |
| Call for papers | `/ar/call-for-papers/` | `/en/call-for-papers/` | دعوة للمشاركة | Live |
| Submit | `/ar/submit/` | `/en/submit/` | التقديم | Live |
| Key dates | `/ar/dates/` | `/en/dates/` | المواعيد الأساسية | Live |
| Program | `/ar/program/` | `/en/program/` | البرنامج | Dated sentence (published 11 Mar 2027) |
| Committees | `/ar/committees/` | `/en/committees/` | اللجان | Live (supreme committee) |
| Venue and travel | `/ar/venue/` | `/en/venue/` | المكان والسفر | Live (incl. remote rule) |
| Contact | `/ar/contact/` | `/en/contact/` | تواصل معنا | Live |
| Appel à communications | n/a | n/a | `/fr/` (French only) | Live |
| Not found | `/404.html` | n/a | bilingual | Live |

Eight pages per language, 16 in all, plus `/fr/`. Keynote speakers, Partners and journals, and Register to attend are not built until the organizers supply their content (PRD D12); each returns with its own page and a navigation entry then.

Language equivalence: every Arabic page has an English twin at the same slug. The French page is the twin of *Call for papers* only; on other pages the French link points to `/fr/`.

## Primary navigation

Targets below are written as slugs; each page links within its own language prefix (`/ar/…` or `/en/…`).

Seven flat links, no dropdowns. Home is reached by the brand (the seal and conference mark), so it has no item. Order is the order an author needs things; it reads right-to-left in Arabic and left-to-right in English.

| # | Arabic | English | Target |
|---|---|---|---|
| 1 | دعوة للمشاركة | Call for papers | `/call-for-papers/` |
| 2 | التقديم | Submit | `/submit/` |
| 3 | المواعيد الأساسية | Key dates | `/dates/` |
| 4 | البرنامج | Program | `/program/` |
| 5 | اللجان | Committees | `/committees/` |
| 6 | المكان | Venue | `/venue/` |
| 7 | تواصل معنا | Contact | `/contact/` |

One name per page in the frame: the footer site map and the mobile menu use these same labels, read from the same list (`src/lib/navigation.ts`).

Plus, always reachable: the **Submit** item in the navigation (the header's only submit entry, decided 26 Nov 2026), the **sticky submit bar** below 960 px (on Home only once the submission block has scrolled away; not on the Submit page, where it leads), and the **language links** in the header.

Why this shape:
- Seven flat links fit the header from 1140 px in both languages, so nothing needs grouping. The earlier design grouped pages under *About* and *Attend* disclosure menus to fit eleven pages; with eight, the groups hid links for no gain, and the audit of 9 Dec 2026 removed them (PRD D12; the disclosure-navigation script is deleted).
- Submit and Call for papers come first because they serve the site's main goal.

### Behaviour

- **Desktop (≥ 1140 px):** a horizontal row of the seven links, plain anchors.
- **Below 1140 px:** a "Menu / القائمة" button opens a full-height panel (native `<dialog>` with `showModal()`, which gives focus trapping and Esc for free). The panel lists Home first, then the seven links (the footer site map's order), plus the language links. A visible Close button, Esc and a click on the backdrop close it; focus returns to the Menu button.
- **Current page:** `aria-current="page"` and a 2 px underline in `--action`, the same colour as every link. Gold stays inside the logo ([anti-slop rules](../design/anti-slop-rules.md) §3).
- **No JavaScript:** the menu button links to the footer site map (`#site-map`). Nothing is unreachable without JS.

## Header (every page)

The IUL seal, the conference mark and the live title, the language links at the header's end, and the navigation. The language links show at every width, beside the Menu control on narrow screens, so a visitor in the wrong language can switch from the first screen. The live title shows from 768 px. On `/fr/` the header is French (the brand title «L'humanité à l'ère de l'intelligence artificielle», the language links) and has no menu, since there are no other French pages.

There is no "official website" strip (removed 26 Nov 2026, [rulebook V21](../design/anti-slop-rules.md)). A cloned site copies such a sentence word for word, so it tells a visitor nothing the browser's address bar doesn't. Why that is acceptable for security: [threat model T2](../architecture/threat-model.md).

## Language switch

- Links, not a dropdown: **English · Français** on Arabic pages; **العربية · Français** on English pages. Each name is written in its own language with a matching `lang` and `hreflang`; no flags (a flag is a country, not a language).
- Switching keeps the visitor on the same page (`/ar/dates/` ↔ `/en/dates/`). The French link always goes to `/fr/`.
- No automatic redirect by browser language: a Lebanese reader with an English-language phone may still want Arabic, redirects break shared links, and Google's multilingual guidance advises against them.
- **The site root.** `/conferences/hai2027/` is a minimal page that sends visitors to `/ar/`: `<meta http-equiv="refresh" content="0; url=ar/">`, a canonical link to `/ar/` (no `noindex`: a noindex page that names a canonical contradicts itself, so search engines are left to follow the redirect), and a plain bilingual link for anyone whose browser ignores the refresh. It carries the same CSP as every page and needs no server configuration. If IUL IT can configure a server redirect (PRD O1), a 301 from `/` to `/ar/` replaces it.
- **One quiet suggestion, Arabic pages only.** When the browser's preferred languages (`navigator.languages`) put English before Arabic, Arabic pages show one plain link under the header, "Read this page in English" (`lang="en"`), to the twin `/en/` page, with a text button to dismiss it. The link names the action instead of describing the site (V21). No banner, card, pill or icon (rulebook V1–V9). English pages show no suggestion. The dismissal is not remembered: the site stores nothing in the browser, so the line can reappear on the next page. Without JavaScript nothing shows; the language links in the header are always there.

## Footer (every page)

1. About line: full conference title, IUL, dates.
2. Full site map (Home and the seven navigation pages, same labels as the header): this is also the no-JS navigation. `/fr/` has no site map.
3. Contact: the heading "Contact" / «تواصل» and the conference email as a `mailto:` link, shown only once `site.contactEmail` is set. It is `null` until IUL confirms the mailbox exists (PRD O1, D12), so today the block is absent. No sentence introducing the address (V21), no copy button (V19), and no phone line (the coordinators' numbers are on Contact).
4. Arabic footer only: the tagline «معرفة تتجدّد… وإنسانية تقود» (design-system §1).
5. Legal line: "© 2026 Islamic University of Lebanon" (in French on `/fr/`). The site's privacy facts are recorded in the [architecture overview](../architecture/overview.md), not narrated in the footer (V21).

## Persistent "dates + submit" element

Taken from CSNet's always-visible important-dates box, adapted:
- **Home, desktop:** the navy submission block in the hero (status sentence with the deadline; submit button; link to the full call).
- **Inner pages, desktop ≥ 960 px:** a compact version of the same block in a side column on *Call for papers*, *Submit* and *Dates*. Other pages rely on the Submit item in the navigation.
- **Where each submit control goes:** The sticky bar and the nav's Submit item go to the Submit page; the submission block's button goes straight to the form.
- **All pages, below 960 px:** a sticky bottom bar with the next deadline and a link to the Submit page. Pages reserve its height (`scroll-padding-bottom`) so it never hides a focused element (WCAG 2.2 *Focus Not Obscured*). On Home the bar stays hidden while the submission block is on screen or still below it; on Call for papers it hides while the closing call to action is on screen (a small script; without JavaScript the bar always shows). The Submit page has no bar, since the bar links to it (decided 2 Dec 2026). The bar leaves after the abstract deadline (12 January 2027, Beirut time), since its job is getting abstracts in.
- The element always describes the **next** milestone: before 12 Jan it is the abstract deadline; after 25 Jan it becomes the full-paper deadline (accepted authors only); after 1 Mar it becomes "See the program".
