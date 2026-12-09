# Page-by-page specs

Content source of truth: the v4 draft (24 Nov 2026). "v4 §X" points to the matching v4 section; the text is copied from v4 into the content files during implementation, not rewritten, unless this spec gives new copy. All copy exists in Arabic and English; the Arabic is the original.

Binding: [anti-slop-rules.md](../design/anti-slop-rules.md). Every section below carries a **Why:** line, the visitor's need it serves (rulebook §1, gate question 1). A section without a convincing why is cut. Components are defined in [design-system.md §6](../design/design-system.md).

Shared on every page (not repeated below): header with the seal, mark, navigation and language links, footer, sticky submit bar below 960 px (on Home it appears only after the submission block has scrolled away; the Submit page has none, since the bar links there). The sticky bar and the nav's Submit item go to the Submit page; the submission block's button goes straight to the form. See [sitemap-and-navigation.md](sitemap-and-navigation.md).

**One primary button per view.** On every page the only filled button in the main content is the submission link. Everything else is a secondary button or a text link.

## Shared states

| State | When | Look and words |
|---|---|---|
| **Submission open** | now < 12 Jan 2027 23:59 Beirut | One status sentence: «باب تقديم الملخصات مفتوح حتى 12 كانون الثاني (يناير) 2027 (بتوقيت بيروت).» / "Abstract submission is open until 12 January 2027 (Beirut time)." Then the submit button. No "days left" count (removed 9 Dec 2026, PRD D12). |
| **Submission closed** | after 12 Jan 2027 | One status sentence: "Abstract submission closed on 12 January 2027. Decisions are sent on 25 January 2027." The button is removed; the block points to the next milestone. |
| **Not yet published** | content the organizers have not supplied | If the organizers gave a date, one sentence with it (Program: "will be published on 11 March 2027"). If they gave none, the page is not built (PRD D12). No card, no pill, no dashed border. Never lorem ipsum, never an undated "announced once confirmed" page. |
| **Last updated** | the call for papers and the key dates only | Small muted line at the end of the main content: "آخر تحديث: 25 تشرين الثاني 2026 / Last updated: 25 November 2026", taken from the content file's date. Muted is allowed here because it is skippable metadata (V16). Accepted authors need to know a page is current. |

The current submission state and the next milestone are chosen in the visitor's browser by a small script (≤ 1 KB). Without JavaScript the block shows the absolute deadline only; nothing is wrong, just less precise. Reason: a static build freezes "today", so a state chosen at build time would be stale the next day.

---

## Home `/ar/`, `/en/`

Job: get an author from "what is this?" to the submit link in one screen, and give enough credibility to act. The submission block leads; every other section supports it, and each takes the shape of its content (definition list, prose, list, table).

| # | Section | Content | Why |
|---|---|---|---|
| 1 | Hero (title side + submission block) | H1: the conference title «الإنسانية في عصر الذكاء الاصطناعي» / "Humanity in the Age of Artificial Intelligence", with the official subtitle «تحوّلات المعرفة وتحديات المسؤولية» / "Transformations of Knowledge and Challenges of Responsibility" on its own line inside the same heading, same heading colour, smaller size. No two-tone accent words. Under it, one sentence in body colour at body size: the organizing faculties and branch, "refereed international conference", and the patronage of the IUL President (v4 hero and §intro first paragraph). Facts as a DefinitionList: Date / Venue / Fees / Paper languages. No eyebrow, no icons. | A first-time visitor learns what, when and where in one screen and reaches the submission. |
| 2 | Submission block (navy) | Status sentence "Abstract submission is open until 12 January 2027 (Beirut time)." No days-left count: kept on 26 Nov 2026, removed on 9 Dec 2026 because none of the 13 reference conference sites had one (PRD D12). **Primary button "Submit an abstract" / «تقديم ملخص»**, linking to the active system's URL from config; then the text link "Read the full call for papers". Nothing under the button explains where it goes (V21). No pill, no big number, no shadow. | The site's main goal. |
| 3 | Central question | Plain h2 «الإشكالية المركزية» / "Central question" only if the heading outline needs one. The question set large as a Naskh / Plex Serif quote (v4 §problem), then the organizers sentence (v4 §intro first paragraph, shortened to the 4 units) in body colour. No eyebrow. | The conference's thesis is what makes an author decide to write for it. |
| 4 | Themes | H2 «محاور المؤتمر» / "Themes", no count. One line: the sub-topics are indicative; choose the closest theme when you submit (v4 notice). ThemeList: each theme's official ordinal and title (v4 wording: «المحور الأول: …» / "Theme 1: …"), full sub-topics in a `<details>`, one open at a time. | Authors must choose one theme when they submit, so they need all 6 with their sub-topics. |
| 5 | Key dates | H2 «المواعيد الأساسية» / "Key dates". DatesTable with the 5 milestones (v4 §dates); the next milestone's row in bold with the word "next". Under it, the ISBN proceedings line, and one sentence on abstract length (250–350 words, 3–5 keywords) linking to the call. | Authors plan around deadlines, and the dates are the steps, so the old "How to take part" row merges here. |
| 6 | Attending | H2 «الحضور والمشاركة» / "Attending". The Zoom sentence (remote participation only for researchers based outside Lebanon) and a text link "Venue and travel". The in-person sentence is on Venue, since Home's facts already give date and place. Underlined text link, no arrow. No cards, and no items for pages that do not exist (V14). | Tells researchers abroad whether they can take part, and where the venue details are. |
| 7 | Footer | Shared footer. | Contact and full site map on every page. |

Phone order (below 960 px): H1 with the subtitle, then the submission block, then the organizers sentence, then the facts. The first phone screen therefore holds the deadline and the direct form button, and the sticky bar stays hidden until the block has scrolled away, so a phone never shows two submit objects at once. Decided 26 Nov 2026.

Not on Home, deliberately: committee table (Committees page), CMT acknowledgement (Submit page), the objectives list (Call for papers), the publication fine print ("acceptance is not final acceptance for publication", in the call only), keynotes, partners and registration (no pages yet, PRD D12), any step row or timeline (the DatesTable is the steps).

## Call for papers `/ar/call-for-papers/`, `/en/call-for-papers/`

Job: the complete, printable call. Long-form reading page; side column on desktop.

1. H1 "دعوة للمشاركة / Call for papers" + one-line summary (dates, place, deadline). **Why:** confirms in one line that this is the full call and when it closes.
2. Invitation and preamble (v4 §intro, all paragraphs). **Why:** authors and their deans need the official framing to judge fit and to cite the call.
3. Central question and **objectives** (v4 §problem, numbered list of 6). **Why:** authors shape their abstract to answer the question and match an objective.
4. **Themes**: 6 sections, each with an anchor (`#theme-1` … `#theme-6`), the official ordinal title, the full sub-topic list (v4 §themes), and the "indicative sub-topics" notice as a plain paragraph. Each theme is an open section on desktop. On phones each is a native `<details>`, collapsed except the one linked from Home, and one is open at a time. **Why:** the author picks one theme and needs every sub-topic to choose well.
5. **Participation conditions** (v4 §conditions) as LegalArticles: the legal number opens each item as its own text, «المادة الأولى.» / "Article 1." inline, not a label above. **Why:** these are the rules an abstract is judged against, and the law faculty cites them by article.
6. **Abstract requirements** (v4 §abstract, 6 items) + the sentence about full-paper instructions arriving with acceptance. **Why:** an abstract that misses one requirement is rejected before review.
7. **Fees, review and publication** (official page) with the publication notice as a plain paragraph, key clause in bold, then the ISBN line and the two official lines on partner journals (to be announced in a later circular) and on papers selected for excellence, with the fees the conference covers. **Why:** authors need to know it is free, that acceptance is not publication, and where selected papers can go, before they commit.
8. CTA block: the submit button and a text link to the Submit page. No arrows, no caption under the button. Below 960 px only (from 960 px the side column's block is beside it, so a second filled button would share the view), and only until the abstract deadline. **Why:** a reader who has finished the call is ready to act.
9. Last updated (shown only here and on Key dates). **Why:** shows the call is current.

Side column (desktop ≥ 960 px): sticky compact submission block (its text link goes to the Submit page, not back to the call) + "On this page" anchor list. **Why:** on a long page the deadline and the way back to each section stay in reach.
Print: see [print.md](print.md). This is the page people print and pin up.

## Submit `/ar/submit/`, `/en/submit/`

Job: remove every doubt between "I want to submit" and pressing submit on Microsoft's form.

1. H1 "التقديم / Submit your abstract". **Why:** names the task.
2. Status = the submission block (open/closed). **Why:** the first thing a submitter checks is whether submission is still open.
3. "Before you start": a plain bulleted list, no tick icons (v4 §abstract): 250–350 words; problem, aim, method, results; 3–5 keywords; data for every author (name, rank, specialization, affiliation, country, email, phone, theme); corresponding author for joint papers; Times New Roman 14 (AR) / 12 (FR, EN) if attaching a file; then the official sentence on how the full paper follows. **Why:** having every item ready avoids a half-filled form.
4. Steps (a plain `<ol>`, where order matters), as the official page's "How to submit" gives them: create or sign in to a Microsoft CMT account; open the conference page on CMT; select *Create New Submission*; enter the title, abstract, author information and theme; upload the manuscript, review, submit before the deadline. The link is `links.submission`, the one config value. **Why:** first-time CMT users need the exact sequence.
5. CMT acknowledgement (required by Microsoft): the English paragraph from the official page, shown on both language versions (Microsoft's wording, `lang="en"` inside the Arabic page). **Why:** a condition of using CMT.

Deliberately absent (PRD D12, audit of 9 Dec 2026): a "Where your data goes" note, a security note naming the real Microsoft address, a separate full-paper section and a contact section. They explained the system to the reader, and none of the 13 reference sites does. The full-paper rule is the official sentence that ends "Before you start". The phishing protection does not depend on page text: the build-time link allowlist and the built-site guard mean the site links only to the official CMT address (threat model T2).

## Key dates `/ar/dates/`, `/en/dates/`

1. H1, intro line (all deadlines Beirut time, UTC+2). **Why:** authors abroad must convert the deadline to their own time.
2. DatesTable, 5 milestones (v4 §dates), next milestone in bold with the word "next". Each date is a `<time datetime>`. Not a timeline (V7). **Why:** one place to check every deadline.
3. v4 note on full-paper review comments and journal schedules. **Why:** sets expectations for dates the conference does not control.
4. "Add to calendar" is **not** included: an `.ics` file is a download most of the audience won't use, and the dates are few.

## Program `/ar/program/`, `/en/program/` (dated sentence)

Launch: one sentence, "The final scientific program and presentation guidelines will be published on **11 March 2027**.", the date bound to its day, and a Key dates link. **Why:** presenters and attendees come here to plan their 2 days; until then they need the publication date.

Filled state (March): day tabs (17 / 18 March) using a radio-style tab list that degrades to two stacked sections; per day a table of sessions: time · hall · session title · chair · papers (author, title). Day 1 morning opening is shared; afternoon sessions run in parallel halls (kickoff meeting), so hall is a column, not a separate page. Remote presentations are marked with the word "remote / عن بُعد" (no icon).


## Committees `/ar/committees/`, `/en/committees/`

1. H1 "اللجان / Committees". **Why:** names the page.
2. Supreme committee (v4 §committee) as role → name pairs. Desktop: a two-column semantic table (`<th scope="row">` for role). Phones: the same data as a definition list (`<dl>`), not a CSS-hacked table, so screen readers keep the pairing. **Why:** authors and their institutions check who stands behind a conference before submitting.
3. Scientific committees: a plain paragraph (v4 §partnerships first bullet: "formed of professors from local, Arab and international universities and announced on the proposal of the scientific committee chairs"). **Why:** reviewers' standing matters to authors; the paragraph says when they are named.
4. Roles and names, in Arabic and English, are the official page's wording (PRD O4/O5, resolved 8 Dec 2026): the Media Committee, and the secretariat's two names joined by "and".


## Venue and travel `/ar/venue/`, `/en/venue/`

1. H1 "المكان والسفر / Venue and travel". **Why:** names the page.
2. Venue: Islamic University of Lebanon complex, Wardaniyeh Branch, dates, "held in person" (the sentence Home no longer carries). Campus photo (when O3 arrives) with text beside it, never on it. **Why:** attendees need to know where to go.
3. Getting there: address, a link out to Google Maps / OpenStreetMap (a link, not an embed: an embedded map is ~1 MB of third-party script and sets cookies). Driving note from Beirut (time) once organizers confirm. **Why:** attendees need directions to a campus outside Beirut.
4. Remote participation (`#remote`, no navigation entry): "Zoom is available only to researchers based outside Lebanon, under technical and organizational arrangements communicated to them later" (v4 §participation), as a plain paragraph. Who qualifies, what they receive (link by email, never on the site), presentation tips once provided. **Why:** researchers abroad decide whether to submit based on this rule.
5. Travel and stay: participants from abroad cover travel and accommodation (v4 §fees). Visa: "Contact us if you need an invitation letter" (only if the organizers confirm they issue letters; otherwise omitted). **Why:** costs and visas decide whether someone abroad can come.


## Contact `/ar/contact/`, `/en/contact/`

The three coordinators the official page lists (role and name as the page words them, then the number as a `tel:` link in international format, from `site.coordinatorPhones`; O6 resolved 8 Dec 2026), under the heading "Inquiries and coordination". The conference email is shown first, as a `mailto:` link with no sentence introducing it (no copy button, V19; no "please use this address", V21), only when `site.contactEmail` is set; it is `null` until IUL confirms the mailbox exists (PRD O1, D12), so the page shows the phones alone. No bare email line at the end of any other page. No contact form (the site collects no data). **Why:** authors and attendees with a question need a person.

## Appel à communications `/fr/` (French)

One page, `lang="fr" dir="ltr"`, Latin typography (IBM Plex Sans + IBM Plex Serif, per [design-system.md §3](../design/design-system.md)). Sections: title and dates; short invitation; the central question; 6 themes with full sub-topics; conditions; abstract requirements; key dates (the same table as Key dates, since the site has no French page for it); submit button. The same components and rules as the Arabic and English pages. Header shows only the seal, the logo and links to العربية and English; the H1 "Appel à communications" says what the page is, so no line in the header repeats it (V21). Text from the French section of the administration's official page (PRD O2, resolved 8 Dec 2026), without the verse, which that section does not have. The French page has no Submit, Venue or Committees page to link to, so it links to none. Its frame is French (since 9 Dec 2026): skip link, the brand title «L'humanité à l'ère de l'intelligence artificielle», the language links, and a footer with the about line and the copyright in French, with no site map. No menu, since there are no other French pages. **Why:** French is one of the 3 paper languages, and francophone authors read the call in French.

## 404

Bilingual (Arabic first, then English): "Page not found." / «الصفحة غير موجودة.» Links to Home, Call for papers, Submit. No search. **Why:** a broken shared link should still lead to the call and the submit page.
