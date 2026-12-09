# Anti-slop rules for the HAI 2027 website

Status: binding for every design, copy and code change on this project. A design or PR that breaks a rule here is sent back. Written 26 Nov 2026 from the research listed at the end.

The point: a professional designer, or a visitor who has seen a hundred AI-built sites, should find nothing on this site that looks like a model's default. No single pattern proves a site was generated. The giveaway is several defaults showing up together and nobody overruling them. One audit of 1,590 landing pages counted 4 or more of these patterns as "heavy slop". Our target is zero.

## 1. The gate: answer before adding anything

For every element (section, label, icon, colour, border, animation, sentence), write down the answers. If an answer is weak, the element goes.

1. **Why is it here?** What does the visitor need from it? "It looks designed" is not a reason.
2. **What happens if I delete it?** If the page is no worse, delete it.
3. **Would a professional put it here?** Point to a real, well-designed site that does the same thing for the same reason (see `docs/research/` for our reference sites).
4. **Would a designer flag it as AI?** Check it against sections 2 and 3.
5. **Is it real?** Every fact, number, name, image and link exists and is approved. If not, the element waits.

## 2. Visual bans (zero on this site)

| # | Never | Instead |
|---|---|---|
| V1 | **Eyebrows**: a small label above a heading ("INTERNATIONAL PEER-REVIEWED CONFERENCE", "CENTRAL QUESTION", "Theme 1"), with or without a dot, uppercase or not | The heading says it. Real information (a date, a category) goes into the heading or the sentence under it. |
| V2 | **Pills and badges with dots** ("• Open", "• Next", "• To be announced", "NEW") | Status as a plain sentence in the text: "Abstract submission is open until 12 January 2027." At most one status statement per page, and only for a live status. |
| V3 | **A coloured bar on one side of a box** (left or top stripe on a card or notice) | A full thin border, a tinted background, or plain bold text. Most notices need no box at all. |
| V4 | **Grids of identical cards** (icon or label on top, title, a few lines, "+ 4 more") | Content set as text: lists, tables, headings with paragraphs. A card only for an object that is separately clickable and genuinely self-contained. Never cards inside cards. |
| V5 | **Big-number hero / stat tiles** (huge "49" + small "days left", rows of figures) | The deadline as a date in a sentence. No countdown at all (removed 9 Dec 2026, PRD D12); never a display number. |
| V6 | **1-2-3 step rows** with large numerals | Use numbers only when order matters and the steps aren't already shown somewhere else. Our steps are the key dates, so show them once, as a table. |
| V7 | **Horizontal dot timelines / steppers** | A table: date, what happens. The official call already presents the dates as a table. |
| V8 | **Arrows bolted onto links** ("Venue and travel →") | Underlined link text that says where it goes. No arrow glyphs on links or buttons. |
| V9 | **Icons decorating facts and headings** (calendar next to a date, pin next to a place, icon before every card title) | Icons only where they speed up recognition of an action: download, print, external form, menu, language. One library (Tabler), one stroke, never as ornament. |
| V10 | Gradients, gradient text, glow, glassmorphism, background grids or dots, blobs, neon, noise textures | Flat colour from the palette. |
| V11 | Scroll-triggered fade/slide-in, hover lift on cards, count-up numbers, pulsing or blinking dots, marquees, parallax, decorative motion of any kind | Content visible on load. Motion only as feedback to an action (hover colour, focus, open/close), ≤ 200 ms, off under `prefers-reduced-motion`. |
| V12 | Emoji anywhere | Words, or a Tabler icon where V9 allows one. |
| V13 | Invented imagery: AI illustrations, stock "people at laptops", 3D shapes, robots and brains, decorative circuit linework | Real photos of the Wardaniyeh campus and past IUL conferences once supplied. Until then, no imagery. Typography carries the page. |
| V14 | **"Coming soon" / "To be announced" cards on the Home page** | Home shows only real, available content. Pages without content are not built (decision D12; Program is one dated sentence), and Home doesn't advertise them. |
| V15 | Identical section rhythm: every section = centred heading + grey intro line + grid, separated only by alternating background colours | Sections shaped by their content: a table for dates, a list for themes, prose for conditions. One section clearly leads; others support it. |
| V16 | Small light-grey text for anything the reader needs (patronage, organisers, conditions) | Body colour at body size. Muted colour only for metadata that can be skipped. |
| V17 | Two equal-weight buttons side by side ("Submit" / "Learn more") | One primary action per view. Secondary paths are text links. |
| V18 | Fake or unsourced content: numbers, testimonials, partner logos, "trusted by", placeholder names, lorem ipsum, invented phone numbers | Nothing until it's real and approved. An empty section is better than a made-up one. |
| V19 | Cute affordances nobody asked for (a "Copy" button beside the email address, tooltips explaining obvious things) | A plain `mailto:` link. |
| V20 | Mono font, all-caps labels or wide letter-spacing as a "technical" or "premium" costume | None. Our readers are humanities and law academics. |
| V21 | **Narrating the interface or the site.** Saying what a control does when its label already says it ("Opens the form on…", "Click to…", "This button…", "Below you'll find…"); describing the site's own behaviour or nature in visible copy ("This site collects no personal data…", "Official website on…"); adding instructions to a self-evident action ("Please use the email address:") | The label names the action, and the action speaks for itself. Behaviour that people genuinely need explained goes on the page that is about it (the privacy notice, the submission guide), not on the control. |

## 3. Consistency limits (inconsistency reads as generated)

- **Radii:** at most 2 values site-wide (small controls, larger surfaces). No pills.
- **Shadows:** none on in-page content. One shadow only for things that float above the page (open menu, dialog).
- **Spacing:** only the 4 px-based scale in the design system; no one-off values.
- **Type sizes:** at most 7 sizes per script, all from the scale.
- **Families:** at most 2 per script (one display, one reading). Any family needs a written reason beyond "it's common". Current choice: IBM Plex Sans Arabic + Plex Sans for display, Noto Naskh Arabic + Plex Serif for reading (design-system §3).
- **Colour:** navy for text and structure, one action colour for everything clickable, gold only inside the logo/seal context. No second accent colour.
- Any value used exactly once in the CSS is treated as a mistake until justified.

## 4. Copy rules (English and Arabic)

Every piece of English copy goes through the `humanizer` skill before merge. On top of that:

1. **No em dashes** (—). Use a comma, colon, full stop or parentheses. Same in Arabic.
2. **Digits, not words** for counts and dates: "6 themes", not "Six conference themes". Better still: don't put counts in headings at all ("Themes").
3. **Plain, specific headings** in sentence case: "Themes", "Key dates", "Submit an abstract", "Conditions". No slogans, no clever titles.
4. **Buttons name the action**: "Submit an abstract". Never "Get started", "Learn more", "Explore", "Discover".
5. **Banned words and shapes:** seamless, unlock, empower, leverage, journey, explore, discover, delve, landscape, pivotal, vibrant, cutting-edge, innovative, prestigious, distinguished, "not just X but Y", "whether you're X or Y", groups of three adjectives, rhetorical questions, "We are excited/proud to…".
6. **No restating what the eye already sees** and no signposting ("Below you will find…", "In this section…").
7. **Official text wins.** Conditions, themes, dates and committee names are quoted from the organizers' approved documents, not paraphrased. The English translation of official text is checked against the Arabic line by line.
8. **Arabic:** formal Modern Standard Arabic as in the official call. No machine-sounding filler (for example «في ظل التطور المتسارع», «لا يخفى على أحد», «تجدر الإشارة إلى»). Any Arabic sentence not taken from an official document is reviewed by a native speaker on the web team before merge.
9. **No hedging, no hype.** It reads like a university announcement, not a product launch.
10. **No narrating the interface** (UX-writing guides call it redundant or self-evident help text). Don't tell people what a link or button will do, how the site behaves, or how to use an obvious control; they click and see. Explanations people need live on the page about that subject (V21).

## 5. Checks before any design or page is approved

1. **Rulebook pass:** go through sections 2–4 item by item against the screenshot. List every hit. Zero hits to pass. Read every line of visible copy for V21 (narrating the interface) on its own: it doesn't show up as a shape, so a visual scan misses it. Every reviewer prompt checks V21.
2. **Impeccable:** detector hook clean, then `/impeccable critique` and `audit` on the page.
3. **Humanizer** on all English copy; native-speaker read of all new Arabic copy.
4. **Zoom-out test:** view the page at 25 %. If every section is the same grey block, the hierarchy is flat; fix it.
5. **Logo-swap test:** replace the logo and name with another conference's. If the page still works unchanged, it says nothing specific; rewrite.
6. **Value inventory:** list every radius, shadow, gap, colour and font size in the CSS; check against section 3.
7. **Side-by-side:** screenshots of our page next to 2 reference sites from `docs/research/`. Would our page sit comfortably beside them?
8. **Reasons on file:** every section in the page spec has a one-line "why" (gate question 1).

## Sources

- [Paralect: 21 patterns of AI slop in design](https://www.paralect.com/blog/signs-of-ai-slop-in-design)
- [Developers Digest: 16 patterns; audit of 1,590 Show HN pages](https://www.developersdigest.tech/blog/ai-design-slop-and-how-to-spot-it)
- [Substack: How I know your website was vibe coded](https://tatsuikeda.substack.com/p/how-i-know-your-website-was-vibe)
- [Illos: AI slop website checklist (consistency)](https://illos.dev/guides/ai-slop-website-checklist)
- [`Laith0003/ux-skill` wiki: anti-AI-slop ban list](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list)
- [`miqdadbadjuber/anti-slop` repository: 40 rules](https://github.com/miqdadbadjuber/anti-slop)
- [925 Studios: AI slop web design guide](https://www.925studios.co/blog/ai-slop-web-design-guide)
- [Studio Maydit: vibe coded vs designed](https://studiomaydit.com/blog/vibe-coded-website-vs-designed)
- [Noqode: 10 signs your design was made by AI](https://www.noqode.fr/en/blog/design-ia-generique)
- [NSW Digital: content style guide, microcopy](https://www.digital.nsw.gov.au/delivery/digital-service-toolkit/resources/writing-content/content-style-guide/microcopy)
- [Nielsen Norman Group: the 3 Cs of microcopy](https://www.nngroup.com/articles/3-cs-microcopy/)
- [Smashing Magazine: how to improve microcopy, UX writing tips for non-UX writers](https://smashingmagazine.com/2024/06/how-improve-microcopy-ux-writing-tips-non-ux-writers)
- Impeccable 4.11 craft floor ("eyebrow above a heading: a ban, not a default") and the humanizer skill (Wikipedia's "Signs of AI writing").
