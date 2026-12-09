# ADR 0005: Content editing after launch

- Status: Accepted
- Date: 2026-11-25

## Context

After launch the content changes often until March 2027: the attendee form appears, the program, keynotes and partners arrive, dates may move. Changes come from the technical committee (not developers) through the technical committee chair. The owner decided the web team makes the edits (PRD D5).

## Options

1. **Edit files in the repo, reviewed by pull request.** No extra system. Requires git and a text editor (or GitHub's web editor).
2. **Git-based CMS** (Decap CMS, Pages CMS, TinaCMS) giving organizers a form-style editor. Needs OAuth logins, an admin page, a static-host deploy hook; more attack surface and setup for an audience that has said it will send changes by message anyway.
3. **WordPress pages** on the IUL site. Out of our control (ADR 0001).

## Decision

Option 1.

- `src/config/site.ts`: conference-wide facts, including the coordinators' phone numbers, the attendee registration URL (or `null` → "opens soon") and the contact email.
- `src/config/links.ts`: every external URL (the CMT submission link among them) and the hostname allowlist.
- `src/content/dates.yaml`: milestones as ISO dates; labels per locale.
- `src/content/pages/{ar,en}/…`: page text, one file per page per language; `src/content/pages/fr/call-for-papers.yaml` (the French call, same schema).
- `src/content/people.yaml`: committees and (later) keynotes, with Arabic and Latin names.
- `src/content/program.yaml`: sessions (March).

Process: change request → branch → edit one file → PR (CI runs schemas, link allowlist, accessibility, budgets) → second team member reviews (organizer approval quoted in the PR for dates and links) → merge → deploy per runbook. GitHub's web editor is enough for text-only changes.

## Consequences

- Organizers depend on the web team for every change; target turnaround is one working day (PRD success criteria).
- No admin logins exist, so there is nothing to phish or brute-force.
- A deploy runbook (`docs/runbooks/deploy.md`) and a content-change runbook are written by the implementation work once the hosting answer (PRD O1) is known.

Update 2026-12-09: `src/config/site.ts` holds no attendee registration URL (the Register to attend page is not built until a form exists, PRD D12), and `contactEmail` is `null` until IUL confirms the mailbox (PRD O1). Keynote and Partners pages likewise wait for content.
