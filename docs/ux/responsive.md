# Responsive behaviour

Mobile-first CSS: base styles target a 360 px phone; breakpoints add layout. Measured share of mobile web traffic is about 40–50% in Lebanon and 60–70% in Saudi Arabia and Egypt (see [audience research](../research/audience.md)), and most attendee traffic arrives from WhatsApp links, so the phone layout is the primary layout, not a fallback.

## Named breakpoints

| Name | Min width | What changes |
|---|---|---|
| `phone` | 0 | One column. Menu button. Sticky submit bar. Themes and committee as stacked lists. Hero: title, facts, then the submission panel. |
| `phablet` | 480 px | Header shows the short conference name beside the logo. Facts in two columns. |
| `tablet` | 768 px | Side gutters 32 px. Theme cards two per row. Steps still stacked. |
| `laptop` | 960 px | Hero becomes two columns (title side 1.55fr, panel 1fr). Sticky bar disappears; the side submission panel appears on Call for papers, Submit and Dates. Steps three across. Timeline horizontal from 900 px. |
| `desktop` | 1140 px | Full horizontal navigation and header submit button. Theme cards three per row. |

Content max width 1200 px. Reading text max about 65 characters (≈ 62ch in Arabic Naskh, which sets wider).

## Rules

- **No horizontal page scroll at any width ≥ 320 px**, including 400% zoom (WCAG 1.4.10 Reflow). Only the program table may scroll sideways inside its own container, with a visible "scroll" hint.
- **Touch targets ≥ 44 × 44 px** for every link and button that stands alone (WCAG 2.5.8 requires 24 px; older users need more). Inline text links are exempt but get 0.2 em underline offset for easier aiming.
- **Fluid type with `clamp()`** for H1 and H2 only; body text stays fixed (19 px Arabic, 18 px Latin) so it never shrinks on small phones.
- **The sticky submit bar** is 64 px plus the device's bottom safe-area inset. `scroll-padding-bottom` on `html` equals its height.
- **Images** have explicit width and height (no layout shift), `srcset` at 480/960/1600 widths, AVIF with WebP and JPEG fallback, `loading="lazy"` except the first one in view.
- **Landscape phones** (height < 500 px): the sticky bar shrinks to one line (button only) so it does not cover a third of the screen.
- **Large screens** (≥ 1600 px): content stays at 1200 px, centred; backgrounds of alternating sections run full width.
- Test devices (minimum): a 360 × 800 Android (Samsung A-series class, the common phone in Lebanon), iPhone SE (375 × 667), iPad portrait, a 1366 × 768 laptop (common on campus), 1920 × 1080 desktop.
