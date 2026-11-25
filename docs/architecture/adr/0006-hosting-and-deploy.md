# ADR 0006: Hosting and deploy target

- Status: Accepted (target); upload mechanism pending IUL IT (PRD O1)
- Date: 2026-11-25

## Context

The technical committee chair wants the site under the university domain, with the platform reusable for future IUL conferences. The current demo works because WordPress lets IUL upload a single `.html` file into `wp-content/uploads/2026/11/`. A multi-page site cannot live there: WordPress files each upload into a month folder (`11/`, `12/`, `01/`…) and renames duplicates (`page-1.html`), which breaks links between pages and every update. A draft must be live in early December 2026.

## Options

1. **Folder on the IUL server via SFTP:** `iul.edu.lb/conferences/hai2027/`. Stable URLs, official domain, reusable `/conferences/` path. Needs IT to create the folder and give upload access.
2. **Subdomain to a static host:** `conferences.iul.edu.lb` → Cloudflare Pages or GitHub Pages, deployed from the repo on merge. Best workflow (HTTPS, previews, rollbacks), but needs IT to add a DNS record and accept an external host.
3. **WordPress media upload only:** forces a single self-contained HTML file with all pages inside. Weak SEO, heavy page, fragile updates. Fallback only.

## Decision

- **Target:** option 1, `https://iul.edu.lb/conferences/hai2027/`. The build uses `base: '/conferences/hai2027/'`, so moving to option 2 later only changes `base` and `site` in config.
- **Upload:** manual SFTP by a named team member from the CI-built artefact (`dist.zip` attached to a tagged GitHub release), following a runbook with a checksum check. Server credentials stay with that person, not in GitHub. If IT prefers automation, a GitHub Actions job with the SFTP key in a protected `production` environment (required reviewer) is the alternative; that choice gets its own ADR.
- **Previews:** every PR builds a preview on GitHub Pages or Cloudflare Pages with `noindex` and a visible "Preview, not the official site" banner. Previews are for the team and organizers only and are never announced.
- **Until the folder exists:** the existing WordPress demo stays the public page. If IT access is not ready by 5 Dec 2026, we upload the new Home as a single file to the same WordPress location (option 3) as a stopgap, and move to the folder when access arrives.

## Consequences

- Dependence on IUL IT for access and HTTP headers (CSP `frame-ancestors`, HSTS, cache headers); tracked as PRD O1.
- After the conference, the site stays at the same URL with a "past edition" banner (pattern from AIES) and the submission panel removed.
- A future IUL conference deploys to `/conferences/{slug}/` from a copy of this repo.
