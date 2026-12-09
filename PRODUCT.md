# Product

<!-- impeccable:product-schema 1 -->

This file is a short product record for design tooling. It summarizes; it does not decide. Each section names the document that owns the facts, and that document wins on any disagreement. See [ADR 0007](docs/architecture/adr/0007-verification-and-quality-tooling.md) for why this file exists.

## Platform

web

## Stack

Astro (static output) + Tailwind CSS v4 on native HTML elements + Tabler Icons + self-hosted Fontsource fonts (IBM Plex, Noto Naskh Arabic), pnpm. Decided in [ADR 0001](docs/architecture/adr/0001-static-site-generator.md), [0003](docs/architecture/adr/0003-components-and-icons.md) and [0004](docs/architecture/adr/0004-font-hosting.md).

## Users

Owner: [PRD §4](docs/product/prd.md#4-audiences).

- **Prospective authors** (primary): faculty and doctoral researchers in Arabic literature, humanities, law and political science, in Lebanon, the Arab region and abroad. Job: understand the call and submit an abstract by 12 January 2027. Many are senior, non-technical, and reading on a phone after following a WhatsApp link.
- **Accepted authors:** need the full-paper deadline, guidelines, program and venue, and certainty that a page is current.
- **Attendees:** students, faculty, judges and guests; need date, venue, directions and the program.
- **Partner institutions and journals:** judge the conference's seriousness.
- **Organizers and the web team:** change a date or link safely in one place.

## Product Purpose

The public website of the international peer-reviewed conference *Humanity in the Age of Artificial Intelligence: Transformations of Knowledge and Challenges of Responsibility* (Islamic University of Lebanon, 17–18 March 2027, Wardaniyeh Branch). It presents the call for papers and sends people to the right external system. Success is abstracts submitted before the deadline, a conference that reads as credible, and author questions answered without email. Owner: [PRD §2](docs/product/prd.md#2-goals) and [§6](docs/product/prd.md#6-success-criteria).

## Positioning

The official conference site on the university's own domain (`iul.edu.lb/conferences/hai2027/`), in Arabic first and English, with the IUL seal as the endorsement. Authors tell it apart from the fake conference sites that target academics by its address on `iul.edu.lb`, which the organizers announce through IUL's own channels (PRD O11); the pages don't narrate their own authenticity, because a clone would copy that text. Owner: [PRD D9](docs/product/prd.md#5-recorded-decisions-from-the-25-nov-2026-brainstorm), [threat model T2](docs/architecture/threat-model.md).

## Operating Context

Visitors arrive from links shared in WhatsApp groups, email and university social pages, often on mid-range Android phones and expensive mobile data. Academics print the call for papers and pin it on department boards. Submission and registration happen on Microsoft Forms and, later, Microsoft CMT; the site's job ends at that link. Owners: [performance budget](docs/ux/performance-budget.md), [print](docs/ux/print.md), [PRD §7](docs/product/prd.md#7-user-flows-per-role).

## Capabilities and Constraints

- Static pages only: no backend, login, forms, cookies, analytics or third-party requests. The site collects no personal data.
- Arabic (default, right to left) and English are complete; one French call-for-papers page, from the official page's French section.
- The submission link (Microsoft CMT) is one config value.
- Pages without content are not built until the organizers supply it (keynotes, partners, registration; PRD D12). Program is one dated sentence. No placeholder text.
- Undecided, waiting on the organizers: [PRD open items O1–O11](docs/product/prd.md#8-open-items-owner-needed-by) (upload method, French text, photos and vector seal, Latin name spellings, phone, attendee form, guidelines, program, keynotes, partners, seal guidelines, announcing the official URL).

## Brand Commitments

Endorsed sub-brand of the Islamic University of Lebanon: the conference keeps its organizer-approved "Quill & Circuit" logo kit, and the IUL seal comes first in the header, used as supplied, never recoloured. Voice is formal, plain and specific, like a university announcement. The visual direction ("scholarly editorial") is approved and recorded in [design-system.md](docs/design/design-system.md); this file does not restate it.

## Evidence on Hand

- Content source of truth: the organizers' v4 draft (24 Nov 2026), kept outside the repo; copied into content files during implementation.
- Logo kit (SVG) and a raster IUL seal; vector seal and campus photos requested (O3).
- No keynote speakers, partners, journals, testimonials, photos of people or statistics exist yet. Never invent them.

## Product Principles

1. The submission path is the product: every page reaches the submit link and the deadline in one glance.
2. Trust is shown, not claimed: the university's domain in the address bar, the seal and the plain official content do the work.
3. One source per fact: dates, links and people live once and render everywhere.
4. Arabic is the original, not a translation; English is its equal.
5. Honest gaps over filler: an item with a known date says so in one sentence; an item with none has no page yet.

## Accessibility & Inclusion

WCAG 2.2 AA with zero axe violations in right-to-left and left-to-right layouts; the audience skews senior, so larger body text, 44 px targets and no motion are defaults. Owner: [accessibility.md](docs/ux/accessibility.md).
