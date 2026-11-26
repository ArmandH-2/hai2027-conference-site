# Audit: the approved homepage mock against the anti-slop rules

> Note (26 Nov 2026): the audited mock files were replaced the same day by the approved revised mocks; see [`mocks/REPORT.md`](mocks/REPORT.md). The old files remain in the repository history.

Checked: `docs/design/mocks/home-en-desktop.jpg` and `style-tile.jpg` (approved 25 Nov 2026) against `anti-slop-rules.md`. The mock was produced before Impeccable was installed and before these rules existed.

**Result: 15 rule hits, so it fails.** By the 4-or-more threshold used in the research, it reads as heavy slop. Nothing has been built yet (milestone 1 is plumbing only), so fixing the spec now costs nothing in code.

| # | Where | What | Rule | Fix |
|---|---|---|---|---|
| 1 | Hero | "• INTERNATIONAL PEER-REVIEWED CONFERENCE" gold-dot eyebrow | V1 | Delete. "International refereed conference" belongs in the sentence under the title, if anywhere. |
| 2 | Central question | "• CENTRAL QUESTION" eyebrow beside the quote | V1 | Delete. The question is set as the section's own text, introduced by a plain heading if needed. |
| 3 | Theme cards | "Theme 1" … "Theme 6" gold labels above each title | V1 | Fold into the title as the official ordinal: "Axis 1: Education and research from a human perspective" (matches «المحور الأول»). |
| 4 | Submission panel, timeline, attending | "• Abstract submission is open", "• Next", "• To be announced" dot pills | V2 | One plain status sentence in the submission block; no pills anywhere. |
| 5 | Notice under "How to take part" | Gold left-border box | V3 | Plain paragraph with the key clause in bold, or a full-border box if it must stand apart. |
| 6 | Themes | 6 identical cards in a 3×2 grid with "+ N more topics" | V4 | A two-column list of the 6 axes, each with its full sub-topic list behind a native `<details>`, or link to the call-for-papers page. No cards. |
| 7 | Attending | 4 cards with icons in titles | V4, V9 | Two short paragraphs (in person / remote) with text links. |
| 8 | Submission panel | "49 days left" as a huge display number | V5 | "Abstracts close on 12 January 2027." plus, at most, "(49 days left)" in body size. |
| 9 | How to take part | 3 columns with big numerals 1-2-3 | V6 | Merge into the key-dates table; the steps duplicate the dates. |
| 10 | Key dates | Horizontal dot timeline with a "Next" pill | V7, V2 | A table (date / milestone), with the next milestone's row in bold. |
| 11 | Links | Arrows on "Read the full call for papers →", "Venue and travel →", "Remote participation rules →" | V8 | Underlined text only. |
| 12 | Hero facts | Icons before date, venue, "Free to participate", languages | V9 | A plain definition list (Date / Venue / Fees / Languages). |
| 13 | Attending | "To be announced" cards for registration and partners on Home | V14 | Remove from Home. They live on their own pages only. |
| 14 | Whole page | Every section = heading + grey intro sentence + grid, alternating white/paper bands | V15 | Shape sections by content (table, list, prose). The submission block leads; the rest supports it. |
| 15 | Footer | "Copy" button beside the email address; "Phone: published once approved." | V19, V18 | A `mailto:` link; drop the phone line until the number exists. |

Copy hits (rule section 4): "Six conference themes" (spelled-out number in a heading), "Three steps from abstract to decision" (same, plus restating the layout). Both need rewriting and a humanizer pass.

## Things that pass and stay

> Update: the official strip, the domain line and the header submit button were removed later the same day (V21 and owner decisions; see design-system §1 and §6).

- The palette itself (navy, one teal action colour, warm paper ground): it comes from the logo, not a model default. No gradients, glow or glass anywhere.
- One dark submission block as the main object: one clear focal point is what professionals do. It loses the pill, the big number and the shadow.
- The official strip naming the `iul.edu.lb` domain: it does a real job (anti-phishing).
- The central question set large as a quotation: it's the conference's actual thesis, so it earns the space. It loses the eyebrow.
- The single primary action ("Submit abstract") in the header and the domain line under external buttons.

## Open questions for the user

Resolved 26 Nov 2026: 1, IBM Plex (the owner delegated the choice; see design-system §3); 2, the small days-left note is kept.

1. **Latin font.** The spec uses Inter (the #1 named AI default) for Latin headings and UI, justified only by the logo lettering. Option: IBM Plex Sans Arabic + IBM Plex Sans/Serif, a family designed as one bilingual system. That's a stronger reason, but it changes the approved type. The design session should present both side by side before deciding.
2. **Countdown.** Keep "(49 days left)" as small text, or drop it and show the date only? Recommendation: keep it small. It helps the reader and is real.
