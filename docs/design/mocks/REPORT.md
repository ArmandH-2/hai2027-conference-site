# Approved homepage mocks: what they show and the checks they passed

Approved by the owner on 26 Nov 2026, after a rebuild from the revised spec and a second round with 5 layout changes and the seal fix. The 25 Nov mocks failed the rulebook ([audit](../anti-slop-audit-2026-11-26.md)) and were replaced. The mocks were static HTML built outside the repo; these screenshots are the record. Production code follows the design docs, not the mock HTML.

## Screenshots

| File | What it shows |
|---|---|
| `home-ar-1280.jpg`, `home-en-1280.jpg` | Home, desktop, light (scaled to 960 px wide) |
| `home-ar-1280-dark.jpg`, `home-en-1280-dark.jpg` | Home, desktop, dark |
| `home-ar-360.jpg`, `home-en-360.jpg` | Home, phone, full page |
| `home-ar-360-first-screen.jpg`, `home-en-360-first-screen.jpg` | What a phone shows on load: title, then the submission block |
| `home-ar-360-scrolled.jpg` | Phone after scrolling past the block: the sticky bar appears |
| `style-tile-1280.jpg`, `style-tile-1280-dark.jpg` | Tokens, type scale in both scripts, the 2 radii, buttons with focus, DatesTable, ThemeList, DefinitionList, SubmissionBlock, notices, links |

## How the page is built

- Header: the IUL seal first, then the mark and the live title (from 768 px), then the language links at the end side; the navigation on its own row from 1140 px, a Menu control below it. The nav's Submit item is the header's only submit entry; like the sticky bar, it goes to the Submit page, while the block's button goes to the form.
- Hero: the H1 with the official subtitle, one organizers and patronage sentence, and a definition list (Date, Venue, Fees, Paper languages). From 960 px the navy submission block sits beside it; below 960 px it comes right after the H1.
- Then the central question (large Naskh or Plex Serif), the 6 themes as a one-column list of `<details>`, the key dates as a real table with the next milestone in bold plus the word "next", 2 attending paragraphs, and the footer.
- Sections are separated by space on one paper ground. The navy block is the only filled object and its button the only filled button in the content.
- On Home the sticky bar stays hidden until the block has scrolled away, so a phone never shows two submit objects at once.
- The seal is clipped to its own disc in CSS so the JPEG's white corners never show on dark backgrounds; the file is unchanged until IUL supplies a vector (PRD O3).

## Checks passed

1. **Rulebook pass** (V1 to V20, §3 limits, §4 copy): 0 hits on all 3 pages, 0 em dashes.
2. **Value inventory:** 2 radii (4 and 8 px), no shadows, spacing only from the 4 px scale, colours only from tokens, at most 6 type sizes per script, 2 families per script.
3. **Accessibility:** axe (WCAG 2.2 AA tags plus best practice) 0 violations on all 3 pages, light and dark, at 360 and 1280 px.
4. **Reflow:** no horizontal scroll and no overflowing element at 320, 360, 400, 480, 600, 768, 900, 960, 1000, 1100, 1140, 1200, 1280, 1600 and 1920 px.
5. **Impeccable:** audit 18/20; critique 28/36 before the phone-order change, which fixed its top issue (the block sat far down on phones). Detector: only the spec-pinned paper colour remains.
6. **Humanizer** on every English string not taken from the organizers' draft; official text unchanged.
7. **Zoom-out test (25 %):** the navy block and title read first, then the question, the theme list and the table as distinct shapes.
8. **Logo-swap test:** the page depends on its own content (the central question, the 6 IUL themes, the Zoom rule for researchers abroad, the double month names), so it would not work for another conference.
9. **Side by side** with ACL, FAccT, the Doha Institute and the King Faisal Prize (`docs/research/screens/`): the same academic register, quieter, with one clear action.

## Spec questions settled while building

- The organizers sentence appeared in both the hero and the central-question section; the hero keeps it and the question section uses the invitation sentence from the official draft.
- Arabic measure: `62ch` rendered about 95 characters per line in Naskh; `42ch` gives 62 to 65 (responsive.md updated).
- Text on navy and text on the action colour got their own tokens (`--on-navy`, `--on-action`); focus inside navy surfaces uses `--action-on-navy`, since `--focus` is too dark there.
- The header link and the sticky bar go to the Submit page, not the form: navigation links to pages, and the Submit page carries the security note (threat model T2). The block's button goes to the form.

## Changed after approval (26 Nov 2026, rulebook V21)

The owner then banned narrating the interface. The mocks were updated and re-checked the same day, and these screenshots show the result:

- no official strip above the header; the language links sit in the header at the end side, beside Menu;
- no domain line under the submit button, and the label is just "Submit an abstract" / «تقديم ملخص»;
- the footer contact is the Contact heading plus the `mailto:` link, with no sentence before it;
- the footer legal line is only "© 2027 Islamic University of Lebanon".

Re-checked after the change: rulebook pass including V21, 0 hits on all 3 pages; axe 0 violations (light and dark, 360 and 1280 px); no horizontal scroll at the 15 widths; the seal clip unchanged.

The nav's Submit item and the sticky bar go to the Submit page (navigation links to pages, and that page carries the security note); the submission block's button goes straight to the form.

## Open

- Native-speaker review of the Arabic strings the web team wrote: [issue #3](https://github.com/ArmandH-2/hai2027-conference-site/issues/3).
- The IUL seal as a vector or transparent file (PRD O3, O10).
