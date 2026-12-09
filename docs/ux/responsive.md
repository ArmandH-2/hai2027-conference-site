# Responsive behaviour

Mobile-first CSS: base styles target a 360 px phone; breakpoints add layout. Measured share of mobile web traffic is about 40–50% in Lebanon and 60–70% in Saudi Arabia and Egypt (see [audience research](../research/audience.md)), and most attendee traffic arrives from WhatsApp links, so the phone layout is the primary layout, not a fallback.

## Named breakpoints

| Name | Min width | What changes |
|---|---|---|
| `phone` | 0 | One column. Menu button with the language links beside it. Sticky submit bar. ThemeList in one column; committee as a definition list. DatesTable stays a table (2 short columns fit at 320 px). Hero: title, the submission block, the organizers sentence, then the facts. On Home the sticky bar appears only after the block scrolls away. |
| `phablet` | 480 px | Hero facts (the `<dl>`) in two columns. |
| `tablet` | 768 px | Side gutters 32 px. The header shows the live title beside the mark. |
| `laptop` | 960 px | Hero becomes two columns (title side 1.55fr, submission block 1fr). Sticky bar disappears; the compact submission block appears in a side column on Call for papers. Committee table from 768 px (definition list below). |
| `desktop` | 1140 px | Full horizontal navigation; its Submit item is the header's only submit entry. |

These are the only breakpoints Tailwind knows (`phablet:`, `tablet:`, `laptop:`, `desktop:`, and `@variant` in CSS), set in `src/styles/global.css`.

Content max width 1200 px. Reading text max about 65 to 75 characters. Latin text is set as `58ch`: IBM Plex Serif's `ch` (the width of a zero) is wider than its average letter, so `65ch` gave about 86-character lines in French and `58ch` keeps lines under about 80 (changed 9 Dec 2026). Arabic Naskh is set as `42ch`: Naskh's `ch` unit is narrow, and 42ch Naskh's `ch` unit is narrow, and 42ch renders about 62 to 65 Arabic characters per line, measured in the mocks).

## Rules

- **No horizontal page scroll at any width ≥ 320 px**, including 400% zoom (WCAG 1.4.10 Reflow). Only the program table may scroll sideways inside its own container, with a visible "scroll" hint.
- **Touch targets ≥ 44 × 44 px** for every link and button that stands alone (WCAG 2.5.8 requires 24 px; older users need more). Inline text links are exempt but get 0.2 em underline offset for easier aiming.
- **Fluid type with `clamp()`** for H1 and H2 only; body text stays fixed (19 px Arabic, 18 px Latin) so it never shrinks on small phones.
- **The sticky submit bar** is 64 px plus the device's bottom safe-area inset. `scroll-padding-bottom` on `html` equals its height.
- **Images** have explicit width and height (no layout shift), `srcset` at 480/960/1600 widths, AVIF with WebP and JPEG fallback, `loading="lazy"` except the first one in view.
- **Landscape phones** (height < 500 px): the sticky bar shrinks to one line (button only) so it does not cover a third of the screen.
- **Large screens** (≥ 1600 px): content stays at 1200 px, centred. Sections are not told apart by alternating background bands (rulebook V15); the footer's navy runs full width.
- Test devices (minimum): a 360 × 800 Android (Samsung A-series class, the common phone in Lebanon), iPhone SE (375 × 667), iPad portrait, a 1366 × 768 laptop (common on campus), 1920 × 1080 desktop.
