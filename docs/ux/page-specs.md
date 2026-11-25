# Page-by-page specs

Content source of truth: the v4 draft (24 Nov 2026). "v4 §X" points to the matching v4 section; the text is copied from v4 into the content files during implementation, not rewritten, unless this spec gives new copy. All copy exists in Arabic and English; the Arabic is the original.

Shared on every page (not repeated below): official strip, header with navigation and language links, footer, sticky submit bar below 960 px. See [sitemap-and-navigation.md](sitemap-and-navigation.md).

**One primary button per view.** On every page the only filled teal button in the main content is the submission link (or, on Attend, the registration link). Everything else is a secondary button or a text link.

## Shared states

| State | When | Look and words |
|---|---|---|
| **Submission open** | now < 12 Jan 2027 23:59 Beirut | Pill "باب تقديم الملخصات مفتوح / Abstract submission is open"; deadline; days left; submit button |
| **Submission closed** | after 12 Jan 2027 | Pill "مغلق / Closed"; text "Abstract submission closed on 12 January 2027. Decisions are sent on 25 January 2027."; button removed; panel points to the next milestone |
| **To be announced** | page or section without content yet | Dashed-border card; gold pill "يُعلن لاحقًا / To be announced"; one sentence saying what will appear and when (a date if the organizers gave one, else "once confirmed"); contact email as text. Never lorem ipsum, never "coming soon" alone. |
| **Last updated** | every content page | Small muted line at the end of the main content: "آخر تحديث: 25 تشرين الثاني 2026 / Last updated: 25 November 2026", taken from the content file's date. Accepted authors need to know a page is current. |

Days-left and the current milestone are computed in the visitor's browser by a small script (≤ 1 KB). Without JavaScript the panel shows the absolute deadline only; nothing is wrong, just less precise. Reason: a static build freezes "today", so any relative text rendered at build time would be stale the next day.

---

## Home `/`, `/en/`

Job: get an author from "what is this?" to the submit link in one screen, and give enough credibility to act.

| # | Section | Content | Notes |
|---|---|---|---|
| 1 | Hero, left/right split (title side + submission panel) | Eyebrow "مؤتمر علمي دولي محكَّم / International peer-reviewed conference". H1: conference title; second line in teal: "تحوّلات المعرفة وتحديات المسؤولية / Transformations of Knowledge and Challenges of Responsibility". Patron line (v4 hero). Four facts with icons: dates; venue (IUL, Wardaniyeh); "free to participate"; "papers in Arabic, French or English". | Title side comes first in reading order. On phones the panel follows the facts. |
| 1b | Submission panel (navy) | Status pill; "آخر موعد لاستلام الملخصات / Abstract deadline"; date; days left; **submit button**; "Opens the official conference form on **forms.cloud.microsoft**" (domain from config); link "Read the full call for papers". | The page's one bold object. Domain line is mandatory (threat model T2). |
| 2 | Central question | Label "الإشكالية المركزية / Central question"; the question as a large Naskh / serif quote (v4 §problem); organizers sentence (v4 §intro first paragraph, shortened to the four units). | No objectives list here; they live on Call for papers. |
| 3 | Six themes | H2 "محاور المؤتمر الستة / Six conference themes"; intro line (v4 notice about indicative sub-topics + "choose the closest theme when you submit"); six cards: ordinal label (المحور الأول … / Theme 1 …), theme title, first three sub-topics, link "+ N more topics" to the theme's anchor on Call for papers. | Ordinal labels, not icons: authors pick a theme by number in the submission form, so the number is information. |
| 4 | How to take part | H2 "كيف تشارك / How to take part"; three numbered steps: prepare abstract (250–350 words, structure, 3–5 keywords) · submit through the official form by 12 Jan · receive the decision on 25 Jan. Notice: "Abstract acceptance is not acceptance for publication…" + ISBN book (v4 §fees). | Numbers encode a real sequence. |
| 5 | Key dates | H2 "المواعيد الأساسية / Key dates"; five-milestone timeline (v4 §dates) with done / next / upcoming states. | Horizontal from 900 px, vertical below. |
| 6 | Attending | H2 "الحضور والمشاركة / Attending"; four cards: in person at Wardaniyeh (link Venue) · remote via Zoom only for researchers outside Lebanon (link Venue#remote) · Register to attend (to-be-announced state) · Partner universities and journals (to-be-announced state). | |
| 7 | Footer | — | — |

Not on Home, deliberately: committee table (one link from About), CMT acknowledgement (Submit page), Al-Mutanabbi verse (see Call for papers).

## Call for papers `/call-for-papers/`

Job: the complete, printable call. Long-form reading page; side panel on desktop.

1. H1 "دعوة للمشاركة / Call for papers" + one-line summary (dates, place, deadline).
2. Invitation and preamble (v4 §intro, all paragraphs).
3. The Al-Mutanabbi verse as a figure (v4 verse block), Arabic with English translation and attribution. It belongs to a humanities call and gives the page a human voice. Kept off Home to keep Home short.
4. Central question and **objectives** (v4 §problem, numbered list of 6).
5. **Themes**: six sections, each with an anchor (`#theme-1` … `#theme-6`), the full sub-topic list (v4 §themes), and the "indicative sub-topics" notice. Each theme is an open section on desktop. On phones each is a native `<details>` accordion, collapsed except the one linked from Home.
6. **Participation conditions** (v4 §conditions) styled as legal articles: "المادة الأولى … السادسة / Article 1 … 6". This is the law faculty's own convention and makes the rules scannable.
7. **Abstract requirements** (v4 §abstract, 6 items) + the sentence about full-paper instructions arriving with acceptance.
8. **Fees, review and publication** (v4 §fees) with the publication notice.
9. CTA block: submit button + domain line + link to Submit for step-by-step help.
10. Last updated.

Side column (desktop ≥ 960 px): sticky compact submission panel + "On this page" anchor list.
Print: see [print.md](print.md). This is the page people print and pin up.

## Submit `/submit/`

Job: remove every doubt between "I want to submit" and pressing submit on Microsoft's form.

1. H1 "التقديم / Submit your abstract".
2. Status block = the submission panel (open/closed).
3. "Before you start" checklist (v4 §abstract, as a checklist with tick icons): 250–350 words; problem, aim, method, results; 3–5 keywords; data for every author (name, rank, specialization, affiliation, country, email, phone, theme); corresponding author for joint papers; Times New Roman 14 (AR) / 12 (FR, EN) if attaching a file.
4. Steps, numbered:
   - **While Microsoft Forms is the channel:** open the form, fill all fields, submit, keep the confirmation screen.
   - **Once CMT is live** (v4 §cmt-requirements "How to submit"): create or sign in to a Microsoft CMT account; open the conference page on CMT; choose *Create New Submission*; enter title, abstract, authors and theme; upload, review, submit before the deadline.
   The content file holds both step lists; a single config flag (`submission.system: forms | cmt`) selects which one is shown, together with the link.
5. "Where your data goes" note: "The form is run by Microsoft for IUL. This website does not see or store what you enter." Links to Microsoft's privacy statement.
6. Full-paper section: to-be-announced state until 25 Jan 2027 ("Guidelines are sent with the acceptance notice and published here").
7. CMT acknowledgement (required by Microsoft when CMT is used): the English sentence from v4 §cmt-requirements, shown on both language versions (Microsoft's wording, `lang="en"` inside the Arabic page). Hidden while the system is Forms.
8. Help: contact email.

## Key dates `/dates/`

1. H1, intro line (all deadlines Beirut time, UTC+2).
2. Vertical timeline, five milestones (v4 §dates), states done/next/upcoming. Each date is a `<time datetime>`.
3. v4 note on full-paper review comments and journal schedules.
4. "Add to calendar" is **not** included: an `.ics` file is a download most of the audience won't use, and the dates are few.

## Program `/program/` (to be announced)

Launch: to-be-announced card: "The final scientific program and presentation guidelines are published on **11 March 2027**." + Key dates link.

Filled state (March): day tabs (18 / 19 March) using a radio-style tab list that degrades to two stacked sections; per day a table of sessions: time · hall · session title · chair · papers (author, title). Day 1 morning opening is shared; afternoon sessions run in parallel halls (kickoff meeting), so hall is a column, not a separate page. Remote presentations are marked with the video icon and the word "remote / عن بُعد".

## Keynote speakers `/keynotes/` (to be announced)

Launch: to-be-announced card: "Keynote speakers are announced once confirmed." Filled state: speaker cards (photo 1:1, name, title and affiliation, talk title, short bio ≤ 80 words, language of the talk). Photos only with written permission.

## Committees `/committees/`

1. H1 "اللجان / Committees".
2. Supreme committee (v4 §committee) as role → name pairs. Desktop: a two-column semantic table (`<th scope="row">` for role). Phones: the same data as a definition list (`<dl>`), not a CSS-hacked table, so screen readers keep the pairing.
3. Scientific committees: to-be-announced state (v4 §partnerships first bullet: "formed of professors from local, Arab and international universities and announced on the proposal of the scientific committee chairs").
4. Latin spellings come from the organizers (PRD O4/O5); until confirmed, the English page shows names as in v4 English with the Media Committee correction applied only after confirmation.

## Partners and journals `/partners/` (to be announced)

Launch: v4 §partnerships bullets 2–4 as text + to-be-announced card. Filled: logo grid (SVG, monochrome navy, equal optical size, linked to the partner's site with the domain shown on hover/focus) and a journals list (name, publisher, ISSN, free or supported publication).

## Venue and travel `/venue/`

1. H1 "المكان والسفر / Venue and travel".
2. Venue: IUL Wardaniyeh campus, dates, in person. Campus photo (when O3 arrives) with text beside it, never on it.
3. Getting there: address, a link out to Google Maps / OpenStreetMap (a link, not an embed: an embedded map is ~1 MB of third-party script and sets cookies). Driving note from Beirut (time) once organizers confirm.
4. `#remote` Remote participation: "Zoom is available only to researchers based outside Lebanon, under technical and organizational arrangements communicated to them later" (v4 §participation). Who qualifies, what they receive (link by email, never on the site), presentation tips once provided.
5. Travel and stay: participants from abroad cover travel and accommodation (v4 §fees). Visa: "Contact us if you need an invitation letter" (only if the organizers confirm they issue letters; otherwise omitted).

## Register to attend `/attend/`

1. H1 "التسجيل للحضور / Register to attend".
2. Who registers here: people attending without presenting. Authors do not register separately; their submission is their registration.
3. Attendance is free.
4. Launch state: to-be-announced card "Registration opens soon. Follow this page or write to us." When O7 is ready: primary button to the organizers' Microsoft Form + domain line + "What happens next" (confirmation email, QR badge at the door; wording from the organizers).
5. Privacy line as on Submit.

## Contact `/contact/`

Email `conferences@iul.edu.lb` (selectable text + copy button + `mailto:` link). Phone when approved. Postal address of IUL. Response expectation ("We reply within 3 working days") only if the organizers commit to it. No contact form (the site collects no data).

## Appel à communications `/fr/` (French)

One page, `lang="fr" dir="ltr"`, Latin typography (Inter + Source Serif 4). Sections: title and dates; short invitation; the central question; six themes with full sub-topics; conditions; abstract requirements; key dates; submit button + domain line; contact. Header shows only the logo, "Version française de l'appel à communications", and links to العربية and English. Text from the organizers (PRD O2); until it arrives, the page is not published (a missing page is better than machine translation for a scholarly call).

## 404

Bilingual (Arabic first, then English): "This page doesn't exist." Links to Home, Call for papers, Submit. No search.
