# Accessibility: WCAG 2.2 AA

Target: WCAG 2.2 level AA on every page in Arabic, English and French. The audience skews senior (professors, judges), so we treat a few AAA-adjacent choices as defaults: larger body text, 44 px targets, no time limits, no motion.

## Built into the design

| Area | Rule | WCAG |
|---|---|---|
| Contrast | Body text ≥ 4.5:1, large text and UI parts ≥ 3:1, measured for every token pair in [design-system.md](../design/design-system.md). Gold (#C9A24A) never carries text on light backgrounds. | 1.4.3, 1.4.11 |
| Colour alone | Status uses shape + word + colour (pill with dot and label; timeline dot plus "Next" label). | 1.4.1 |
| Text size and spacing | Body 19 px (AR) / 18 px (EN); line height 1.9 / 1.6; layout survives user text-spacing overrides and 200% text zoom. | 1.4.4, 1.4.12 |
| Reflow | One column at 320 CSS px / 400% zoom, no horizontal scroll. | 1.4.10 |
| Focus | 2 px teal-700 outline, 3 px offset, on every interactive element; never removed. | 2.4.7, 2.4.13 (AAA, met) |
| Focus not obscured | Sticky header is not sticky (scrolls away); the mobile submit bar reserves its height with `scroll-padding-bottom`. | 2.4.11 |
| Target size | 44 × 44 px minimum for standalone targets. | 2.5.8 |
| Consistent help | Contact email in the same footer position on every page. | 3.2.6 |
| Language | `lang` on `<html>` and on every inline foreign phrase. | 3.1.1, 3.1.2 |
| Motion | Only hover/press feedback, ≤ 180 ms; nothing animates under `prefers-reduced-motion`. No auto-advancing content, no seconds-ticking countdown. | 2.2.2, 2.3.3 |
| Time limits | None. | 2.2.1 |
| Links | Link text says where it goes ("Read the full call for papers"), never "click here". External links state the destination domain in visible text. All links open in the same tab (new tabs disorient screen-reader and older users). | 2.4.4, 3.2.5 |

## Structure

- Skip link "تخطَّ إلى المحتوى / Skip to content" as the first focusable element.
- Landmarks: `header`, `nav` (labelled "Main" / "Footer"), `main`, `aside` (submission panel, labelled), `footer`.
- One `h1` per page; headings in order, no skipped levels (the eyebrow is a `p`, not a heading).
- Lists are lists, tables are tables (`<th scope>`), the committee becomes a `<dl>` on phones instead of a restyled table.
- Disclosure menus: `<button aria-expanded aria-controls>`; mobile menu is a native `<dialog>` (focus trap, Esc, focus returns to the opener).
- Accordions (themes on phones) are native `<details>/<summary>`.
- Icons are `aria-hidden="true"`; the adjacent text carries the meaning. Icon-only buttons (copy) have visible text.
- Days-left is plain text, not a live region (it does not tick).
- Images: meaningful `alt` in the page language; decorative linework `aria-hidden`; the logo `alt` is the conference name, not "logo".

## Testing (definition of done for each page)

1. **Automated:** axe-core in CI (Playwright) on every built page in AR and EN: zero violations. Lighthouse accessibility = 100.
2. **Keyboard:** tab through the whole page; every control reachable, visible focus, logical order in both directions, Esc closes menus.
3. **Screen readers:**
   - NVDA + Firefox on Windows, with an Arabic voice (eSpeak NG Arabic or Microsoft Hoda/Naayf): Arabic home, call for papers, submit.
   - VoiceOver on iPhone, Arabic and English: home and submit.
   - Check: language switches voice on inline English; dates are read correctly; pills are read with their words.
4. **Zoom and text spacing:** 200% and 400% zoom; the text-spacing bookmarklet.
5. **Contrast:** recheck any new colour pair with a contrast tool; add it to the token table.
6. **Real people:** one session with two senior faculty members (one Arabic-first, one French-first) on their own phones before launch.
