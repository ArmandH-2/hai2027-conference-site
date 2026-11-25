# Conference and institution site teardown

Captured 25 Nov 2026 at 1366 × 850 (screenshots in [`screens/`](screens/), first viewport only, for critique). Eleven sites: five academic conferences, six Arabic/RTL sites. CHI 2026 timed out twice and is not included.

## Summary: what we take, what we avoid

| Take | From | Where it lands |
|---|---|---|
| Persistent "important dates + submit" box on every page | CSNet 2026 | Submission panel and sticky bar ([sitemap](../ux/sitemap-and-navigation.md)) |
| Rules and obligations stated up front, as numbered items | CSNet 2026 | Legal-article conditions on Call for papers |
| Submission platform URL printed in full | FAccT 2026 | Domain line under every external button |
| Dated news/announcement list | ACL 2025 | Optional "Updates" list on Home once there is news (not at launch) |
| "You are viewing a past edition" banner | AIES 2025 | Post-conference state of the site (after 19 Mar 2027) |
| Official-site strip, mirrored arrows, accessible language link | UAE Design System | Official strip, `.icon-fwd`, language links |
| Language toggle named in each language | Int'l Prize for Arabic Fiction | Language links |
| Naskh-style Arabic display for literary seriousness | IPAF, ACSS | Naskh reading face, Naskh pull-quote |
| Real group photo of researchers, text below not on it | ACSS | Imagery direction |
| Trilingual identity (AR/EN/FR) in one lockup | ACSS | Justifies the French CFP page |

| Avoid | Seen at | Why |
|---|---|---|
| Full-screen preloader | GAIN Summit (Riyadh) | Still spinning after 6 s; on Lebanese connections visitors leave |
| Blank page until heavy JS loads | Ithra | Nothing visible after 4 s |
| Text over busy photos | ACL 2025, King Faisal Prize | Contrast fails; Arabic dots and marks get lost on texture |
| Stock "AI" particle imagery | AIES 2025 | Cliché; signals tech conference, wrong for humanities and law |
| Carousels, tiny Arabic body text, dated chrome | Doha Institute | Hidden content, low legibility for senior readers |
| Hamburger-only navigation on desktop | IPAF | Hides structure from people who scan menus to judge completeness |
| Dense 2010-era layout, sidebar eating mobile width | CSNet 2026 | Good content, poor reading |
| Language link as tiny low-contrast text | King Faisal Prize | Arabic-only visitors must find the switch at once |

## Notes per site

### Academic conferences

**CSNet 2026**, `csnet-conference.org/2026/registrations/`, the organizers' reference ([screenshot](screens/csnet-2026-registrations.jpg)). Ten flat nav items (Committee, Keynotes, Tutorials, Program, Registrations, Camera Ready, Venue & Info, Visa, Call For…). Left sidebar on every page: sponsors, **Important dates** (submission, notification, camera-ready, conference), **Submissions** button, previous editions. The Registrations page is a fee table (authors vs participants, member vs non-member, early vs late) followed by obligations: every accepted paper needs one registered author who presents in person. Why the organizers pointed at it: registration as a distinct step for non-authors. HAI is free, so our version is a free attendee registration page that links to a Microsoft Form (PRD D2).

**ACM FAccT 2026** ([screenshot](screens/facct-2026.jpg)). Plain Bootstrap. Above the fold: location and dates in one sentence, then deadlines as bold label/value lines and "Submission platform: https://openreview.net/…" as a full URL. Take: full URL builds trust and lets people verify. Avoid: no hierarchy; everything has the same weight.

**ACL 2025** ([screenshot](screens/acl-2025.jpg)). Logo + 8-item nav (Calls, Program, Registration, Committees, Sponsors, Participants Info, Visa, FAQ); full-width city photo with white text and heavy shadow; then a dated **News** table ("Program schedule is out"). Take: the dated news list. Avoid: text over photo.

**AIES 2025** ([screenshot](screens/aies-2025.jpg)). Yellow banner "You are browsing the site of a past edition… Navigate to present edition"; icon-prefixed all-caps nav; translucent box on a purple particle image. Take: past-edition banner. Avoid: imagery, translucent text panels, mixed icon styles.

### Arabic / RTL

**International Prize for Arabic Fiction** `arabicfiction.org/ar` ([screenshot](screens/ipaf-arabic-fiction-ar.jpg)). Logo top right, segmented "عربي | EN" toggle top left, hamburger menu, full-bleed announcement image, headline in a Naskh-style display face. Correct RTL mirroring. Take: language toggle, literary Arabic display. Avoid: menu hidden behind a hamburger on desktop.

**UAE Design System** `designsystem.gov.ae/ar` ([screenshot](screens/uae-design-system-ar.jpg)). Top strip "هذا هو الموقع الإلكتروني الرسمي لحكومة دولة الإمارات" + accessibility menu + "English" with a globe. Clean RTL nav, two-tone headline (ink + gold), primary filled and secondary outlined buttons with a correctly mirrored arrow ("التوثيق ←"). The best RTL reference found: logical layout, real accessibility features. Take: official strip, button pair, arrow direction.

**Arab Council for the Social Sciences** `theacss.org/ar` ([screenshot](screens/acss-ar.jpg)). Trilingual logo (AR/EN/FR), short nav, large real group photo of a conference, title and mission text **below** the photo in a Naskh-like face, outlined button. Audience closest to ours (social sciences and humanities, Beirut-based). Take: imagery approach, trilingual identity, restraint.

**King Faisal Prize** `kingfaisalprize.org/ar` ([screenshot](screens/king-faisal-prize-ar.jpg)). Floating rounded nav bar, gold headline over a large photo, body text over the photo, tiny "English" link. Take: gold used for the one key word. Avoid: text on photo, buried language link.

**Arab Center for Research and Policy Studies (Doha Institute)** ([screenshot](screens/doha-institute-ar.jpg)). Teal gradient chrome, three-up rotating carousel, two news columns in small grey Arabic text. Avoid: carousel, small low-contrast Arabic, decorative chrome.

**Global AI Summit (GAIN), Riyadh** ([screenshot](screens/gain-summit-ar-preloader.jpg)). Preloader with a spinning ring and "GAIN Summit" for 6+ seconds; content never appeared during the capture. Avoid: any preloader.

**Ithra** `ithra.com/ar` ([screenshot](screens/ithra-ar-blank.jpg)). Solid navy screen after 4 s while JavaScript loaded. Avoid: client-rendered content.

**IUL website** `iul.edu.lb` (checked for assets). Campus pages contain text and accordions but no usable campus photography; the only logo is a PNG. Hence the asset request (PRD O3).

WISE (Qatar) Arabic returned 404 and CHI 2026 timed out; neither is counted.
