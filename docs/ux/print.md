# Print styles: call for papers

Academics print calls for papers, annotate them and pin them on department boards. The Call for papers page (Arabic, English and French) must print as a clean, complete A4 document from the browser's Print or "Save as PDF", without a separate PDF to maintain.

## Rules (`@media print`, one stylesheet section)

- **Page:** `@page { size: A4; margin: 18mm 16mm; }`. Black text on white; no background colours or shadows (they waste toner and many printers drop them anyway).
- **Hide:** navigation, language links, sticky submit bar, the side column (compact submission block), "On this page" list.
- **Keep and reformat:**
  - A print header: logo mark (navy, 18 mm wide), conference title, dates and venue.
  - The full content of all 6 themes (`<details>` are forced open).
  - Conditions as numbered articles, abstract requirements, fees and publication notice, key dates as a simple two-column table.
  - A closing block: "Submit at: {full submission URL}" and "Website: iul.edu.lb/conferences/hai2027" and the contact email.
- **Links:** external links print their URL after the text (`a[href^="http"]::after { content: " (" attr(href) ")"; }`), except where the URL is already printed. Internal anchors print without URLs.
- **Type:** Arabic body Noto Naskh Arabic 11.5 pt / 1.7; English body IBM Plex Serif 11 pt / 1.5; headings in the display face, navy (prints as dark grey on mono printers).
- **Breaks:** `break-inside: avoid` on each theme, each article, the dates table; `break-after: avoid` on headings; orphans/widows 3.
- **Footer on each page:** not reliably supported by browsers through CSS; instead the print header repeats nothing and the closing block carries the URLs.
- **Direction:** Arabic prints RTL with the same logical CSS; numbers stay Western digits.

## Verification

Print to PDF from Chrome and Firefox (Windows) and Safari (iOS share → print) for AR, EN and FR. The Arabic call should fit in 4–5 A4 pages; check no theme splits across pages and every URL is complete.

`tests/e2e/print.spec.ts` checks what can be measured: the hidden screen furniture, every theme open, the closing addresses printed once, and the Arabic call at 4–5 A4 pages in Chromium's PDF. The rules live in `src/styles/print.css`; the dark theme is limited to screens in `tokens.css`, so a page printed from a dark-themed device is still black on white. Themes open through `::details-content` in CSS and, for browsers without it, a `beforeprint` listener in `src/scripts/themes.ts`.

## Option for approval (not in scope until approved)

A QR code in the print closing block that points to the Submit page, generated at build time as inline SVG (no runtime library). It helps people who see the printed call on a notice board. Recommended, needs a yes.
