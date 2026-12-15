# Product requirements: HAI 2027 conference website

Status: approved direction 25 Nov 2026; revised mocks approved 26 Nov 2026 ([`docs/design/mocks/`](../design/mocks/)). Owner: the web team. Content authority: the conference technical committee and its chair, under the conference's academic oversight.

## 1. Context

The Islamic University of Lebanon (IUL) hosts the international peer-reviewed conference *Humanity in the Age of Artificial Intelligence: Transformations of Knowledge and Challenges of Responsibility* on 17–18 March 2027 at the Islamic University of Lebanon complex, Wardaniyeh Branch. The organizers are the Faculty of Letters and Humanities, the Faculty of Law, the Faculty of Political, Administrative and Diplomatic Sciences, and the Tyre Branch.

Paper submission, reviewing and accept/reject decisions run on **Microsoft CMT** (`https://cmt3.research.microsoft.com/HAI2027`), and the site links authors straight to it. The website therefore has no backend, no login and no dashboards: it presents the conference and sends people to the right external system.

A single-page demo already lives at `iul.edu.lb/wp-content/uploads/2026/11/iul-ai-humanity-conference-2027.html`. We are not bound by its design. Its content (the v4 draft, 24 Nov 2026) was the content source until 8 Dec 2026; since then the administration's official conference page is (decision D11).

The kickoff meeting (19 Nov 2026) also said the university wants to reuse this platform for future IUL conferences.

## 2. Goals

1. **Get abstracts submitted before 20 January 2027** (moved from 12 January by the organizers on 14 Dec 2026). Every page leads to the submission link and the deadline within one glance.
2. **Make the conference credible** to senior academics, judges and partner universities: official, complete, carefully written, bilingual.
3. **Answer author questions without email.** Themes, rules, abstract format, dates, fees, language, remote participation, publication terms, all in place before anyone has to ask.
4. **Be trivially safe.** No personal data, no accounts, nothing to breach. The site cannot be used to phish the people it serves.
5. **Be cheap to keep current** for a three-person student team through March 2027, and reusable for the next IUL conference.

## 3. Non-goals

- Collecting any data on the site (submissions, registrations, newsletters, contact forms). External Microsoft tools do that.
- Reviewer or admin dashboards (CMT has them).
- A CMS with logins (see [ADR 0005](../architecture/adr/0005-content-editing.md)).
- QR check-in and certificates (phase 2, Power Automate). The site only links to the attendee form once it exists.
- A full French site (see decision D1).

## 4. Audiences

| Audience | Who they are | What they need | Constraints |
|---|---|---|---|
| **Prospective author** | Faculty and doctoral researchers in Arabic literature, humanities, law, political science; Lebanon, Arab region, francophone and anglophone abroad | Themes, eligibility, abstract format, deadline, submit link, fees, language, remote rule | Many are senior and non-technical; many read on phones; some read Arabic only, some French first |
| **Accepted author** | Authors after 25 Jan 2027 | Full-paper deadline and guidelines, program, presentation instructions, venue, remote arrangements, publication terms | Need certainty that a page is current ("last updated") |
| **Attendee** | Students, faculty, judges, guests who come to listen | Date, venue, how to get there, program | Usually on a phone, arriving via WhatsApp share |
| **Partner institution / journal** | Universities, research centres, journals considering partnership | Seriousness signals: committee, patron, organizers, themes, contact | Desktop, read in English or Arabic |
| **Organizer / content editor** | Technical committee (sends content), web team (edits) | Changing a date or link safely in one place; knowing the change is live | Web team are students; organizers are not developers |

## 5. Recorded decisions (from the 25 Nov 2026 brainstorm)

| # | Question | Decision | Why |
|---|---|---|---|
| D1 | Site languages | Arabic (default) and English, complete. Plus **one French page**: *Appel à communications* (themes, rules, dates, submit link). Structure allows a full French locale later. | Papers are accepted in AR/FR/EN, so francophone researchers need the call in French. A full third locale triples every update for a three-person team; a half-translated French site would look worse than none. French text must come from the organizers. |
| D2 | Attendee registration | In scope. A "Register to attend" page exists from launch with a "registration opens soon" state; it later links to a Microsoft Forms run by the organizers (feeds phase-2 QR check-in and certificates). **Superseded for the launch by D12:** the page is not built until a form exists. | The organizers pointed at CSNet's *Registrations* page. HAI is free, so registration is for headcount, badges and certificates. The site never stores names. |
| D3 | Submission link | Microsoft CMT, one config value (`links.submission`). The interim Microsoft Forms link and the switch between the two were removed on 8 Dec 2026, when the official page named the CMT address. | CMT is the official system; there is nothing left to switch to. |
| D4 | Hosting target | `iul.edu.lb/conferences/hai2027/`, static files. Upload mechanism to be confirmed by IUL IT (open item O1). | The technical committee chair wants it under the university domain; `/conferences/` lets later conferences sit beside it. |
| D5 | Who edits after launch | The web team, in the repo. Organizers send changes through the technical committee chair. | No CMS logins to secure; every change reviewed in a pull request. |
| D6 | Pages at launch | Core call-for-papers set + Program, Keynotes and Partners as **visible "to be announced" pages**. **Superseded on 9 Dec 2026 by D12:** only Program stays, with its date. | Chosen by B2 over auto-hidden pages. Trade-off: three placeholder pages make the site look less complete; mitigated by a designed state that says when each will be filled. |
| D7 | Assets | Check iul.edu.lb first, then request from IUL (open item O3). | iul.edu.lb has no usable campus photos and only a raster logo. |
| D8 | Visual direction | "Scholarly editorial" style tile and AR/EN homepage approved ("i like it"). Revised 26 Nov 2026 to the anti-slop rules (`docs/design/anti-slop-rules.md`); the 25 Nov mock is replaced by the mocks approved 26 Nov (`docs/design/mocks/`). | See [design-system.md](../design/design-system.md) and its mocks. |
| D10 | Content of the single-file fallback (ADR 0006) | One file per language, `hai2027-ar.html` and `hai2027-en.html`: Home's opening and "Attending", then the full call for papers, the Submit sections and the key dates, joined by in-file links. The two files link to each other by file name. Home's question, themes and dates sections are left out, because the call and the dates that follow carry the same text. Nothing links to the other pages, which do not exist on WordPress: "Attending" loses its Venue links and the footer keeps only the contact address, once that address is shown (D12). Decided 2 Dec 2026 by B2, following the plan's recommendation (milestone 5). | The live demo already holds the whole call in both languages, so a Home-only file would take content offline. One language per file keeps one direction and one set of fonts per file. |
| D9 | Relationship to IUL branding | Endorsed sub-brand: the conference keeps its own logo kit; IUL shows through the seal first in the header, the footer and the `iul.edu.lb` domain (the official strip was dropped on 26 Nov 2026 under rulebook V21). The palette is in the seal's blue family, not identical. | The organizer-approved logo gives the conference its own recognisable identity; the university's endorsement carries the trust. Details in design-system.md §1. |
| D11 | Content source and the conference days | The administration's official conference page (8 Dec 2026, Arabic, English and French) is the source of truth for all content. Wherever the site differs from it, the page is right; where the page lacks something the site has (the article numbers), the site's text stays. (The verse was removed on 9 Dec 2026 for this reason.) This corrects the conference days from 18–19 March to **Wednesday–Thursday 17–18 March 2027** everywhere (`src/config/dates.ts`, content, JSON-LD, share cards, tests and docs). | The v4 draft was an older draft. The owner decided on 8 Dec 2026 that the official page wins every difference. |
| D12 | Pages and copy that wait for content (audit of 9 Dec 2026) | (1) The site has 8 pages per language (Home, Call for papers, Submit, Key dates, Program, Committees, Venue, Contact), 16 plus `/fr/`. Keynote speakers, Partners and journals, and Register to attend are not built until the organizers supply their content; they return then. Program stays, as one dated sentence ("will be published on 11 March 2027"). (3) Submit no longer explains the system to the reader: the "Where your data goes" note, the security note, the full-paper section and the contact section are gone. It has "Before you start", "How to submit" (the 5 CMT steps) and Microsoft's required acknowledgment. The phishing protection is unchanged: the build-time link allowlist and the built-site guard mean the site links only to the official CMT address (threat model T2). (4) The "(N days left)" countdown is removed, with the plural-forms helper it needed. (5) `conferences@iul.edu.lb` is not shown: `site.contactEmail` is `null` until IUL confirms the mailbox exists (O1). Resolved 14 Dec 2026: IUL published the address for enquiries, and it is shown again. The official page lists only the three coordinators' phones, which stay on Contact. | Audit on 9 Dec 2026 of every page against 13 real conference sites, plus an independent review. Real conference sites show one dated line or hide the page; none shows an undated "announced once confirmed" page. No attendee form exists and the official page never mentions one. None of the 13 had a countdown, and a visible security note is not a mitigation, since a cloned site would copy it. An unconfirmed mailbox risks mail to an address that may not exist. |

## 6. Success criteria

| Criterion | Target | How we check |
|---|---|---|
| Submit page reachable from every page | 100% of pages, ≤ 1 tap on mobile (sticky bar) | Automated test over the built site |
| Time to understand the call | A first-time author finds deadline, abstract length and themes within 30 s | Hallway test with 5 people from the target faculties, AR and EN |
| Accessibility | WCAG 2.2 AA; zero axe violations; manual screen-reader pass in Arabic and English | axe in CI; NVDA + VoiceOver checklist ([accessibility.md](../ux/accessibility.md)) |
| Performance | Home ≤ 300 KB transferred, LCP ≤ 2.5 s on Lighthouse mobile ("Slow 4G") | Lighthouse CI budgets ([performance-budget.md](../ux/performance-budget.md)) |
| Link integrity | 100% of external links on the hostname allowlist; no broken links | Build-time check + link checker in CI |
| Content freshness | A date or link change is live within one working day of the organizers' request | Content-change runbook, measured on the first real change |
| Privacy | Zero cookies, zero third-party requests at runtime | CI check of built HTML; browser network log |

## 7. User flows per role

### 7.1 Prospective author (main flow)

```mermaid
flowchart TD
  A[Shared link or search<br/>WhatsApp / email / Google] --> B{Language}
  B -->|Arabic| H[Home /ar/]
  B -->|English| HE[Home /en/]
  B -->|French| F[Appel à communications /fr/]
  H --> C[Call for papers: themes, conditions, abstract rules]
  HE --> C
  C --> D{Fits a theme?}
  D -->|No| X[Leave or phone a coordinator]
  D -->|Yes| S[Submit page: steps + what to prepare]
  S --> L[Official submission site on cmt3.research.microsoft.com]
  F --> L
  H -->|submission block| L
```

1. Arrives on Home from a shared link. Sees title, dates, venue, "free", paper languages, and the submission block with the deadline.
2. Reads the central question and the six themes, opens the full call for papers.
3. Checks conditions (originality, AI-use disclosure, languages) and abstract rules (250–350 words, 3–5 keywords, author data).
4. Opens Submit: what to prepare, the five steps on CMT and the link to it.
5. Leaves for the official form. **The site's job ends here**; confirmation comes from Microsoft.

Failure points designed for: wrong language on arrival (language switch in the first screen, named in each language); fear of phishing (the `iul.edu.lb` address announced by the organizers and the allowlisted links; see threat model T2); deadline passed (the submission block switches to "Abstract submission closed" and points to the next milestone).

### 7.2 Accepted author

1. Receives the acceptance by email from the organizers or CMT.
2. Opens Dates: sees the full-paper deadline (1 Mar 2027) marked as the next milestone.
3. Opens Submit for the full-paper rule (the official sentence under "Before you start") and the CMT link.
4. After 11 Mar 2027: opens Program to find their session and hall; Venue for directions; or, if abroad, the remote-participation section.

### 7.3 Attendee

1. Gets a link from a WhatsApp group or the university's social channels.
2. Home shows date and place, and its "Attending" section links to Venue and travel.
3. There is no registration page until the organizers supply a form (D12); attendance is free, as the call states.
4. On the day: opens Venue on a phone for the campus location and the Program for the hall.

### 7.4 Organizer and content editor

```mermaid
sequenceDiagram
  participant O as Organizer (technical committee)
  participant W as Web team member
  participant R as Repo (GitHub)
  participant H as IUL server
  O->>W: Change request (WhatsApp / email), e.g. new CMT link
  W->>R: Branch, edit one content file, open PR
  R->>R: CI: schema check, link allowlist, a11y, budgets
  W->>R: Second team member reviews, merges
  W->>H: Upload build output (runbook)
  W->>O: "Live" + link to the changed page
```

The editor changes data, never markup: dates live in one file, links in one file, page text in one file per language. A wrong date format or an unknown link domain fails the build before anything is uploaded.

## 8. Open items (owner, needed by)

| # | Item | Owner | Needed by |
|---|---|---|---|
| O1 | IUL IT: how files reach `iul.edu.lb/conferences/hai2027/` (SFTP folder? who holds credentials?), whether they can set HTTP headers (CSP `frame-ancestors`, HSTS), whether they can add our sitemap to the university's `robots.txt` ([seo-and-social.md](../ux/seo-and-social.md)), and whether the mailbox `conferences@iul.edu.lb` exists. The mailbox part is resolved: IUL's call brochure and post of 12 Dec 2026 give it as the address for enquiries, so it is set in `src/config/site.ts` and shown on Contact and in the footer. The administration's own page now lives at `iul.edu.lb/hai2027/`; IUL IT chooses the folder for this site and builds for it with `SITE_ORIGIN` and `SITE_BASE` ([deploy runbook](../runbooks/deploy.md), 15 Dec 2026) | Web team to ask IT | 1 Dec 2026 |
| O2 | French text of the *Appel à communications* | Resolved 8 Dec 2026: the official page has a French section; `/fr/` publishes it | Done |
| O3 | Assets: (a) 6–10 landscape photos of the Wardaniyeh campus (exterior, main hall/theatre, a lecture hall), at least 2000 px wide, with permission to publish; (b) the IUL seal as vector (SVG, AI, EPS or PDF); (c) 5–10 photos of past IUL conferences (audience and stage); (d) partner and journal logos as vector when partners are confirmed | B2 to request | 3 Dec 2026 (a–c) |
| O4 | Approved Latin spellings of committee names (the v4 English and the source index spell four names differently) | Resolved 8 Dec 2026: roles and names as the official page writes them, in all three languages | Done |
| O5 | v4 English mistranslation: one supreme committee member is listed as "Chair, Information Technology Committee"; the Arabic says اللجنة الإعلامية (**Media** Committee) | Resolved 8 Dec 2026: the official English page says "Chair, Media Committee" | Done |
| O6 | Public phone number (v4: "not yet approved") | Resolved 8 Dec 2026: the official page lists three coordinator numbers, shown on Contact as `tel:` links | Done |
| O7 | Attendee registration form (Microsoft Forms) and its privacy notice. The Register to attend page is built when this exists (D12) | Organizers | Before registration opens |
| O8 | Full-paper guidelines and the program (11 Mar 2027) | Organizers | Per key dates |
| O9 | Keynote speakers and partner institutions/journals. Their pages are built when this exists (D12) | Organizers | When confirmed |
| O10 | Does IUL have brand guidelines for its seal (clear space, minimum size, approved colour versions such as white-on-navy)? If yes, the header and footer must follow them ([design-system.md §1](../design/design-system.md)) | B2 to ask, with O3 | Before launch |
| O11 | Announce the one official URL (`iul.edu.lb/conferences/hai2027/`) through IUL's own channels (the university website, its official social accounts, and the call emails sent from `iul.edu.lb`), and never link to any other copy. This is the main defence against cloned sites (threat model T2) | Organizers | By launch |
