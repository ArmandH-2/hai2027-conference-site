# ADR 0006: Hosting and deploy target

- Status: Accepted (target); upload mechanism pending IUL IT (PRD O1); amended 2026-12-02 (what the fallback holds)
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
- **Previews:** every PR builds a preview on GitHub Pages or Cloudflare Pages with `noindex` (without a visible banner). Previews are for the team and organizers only and are never announced.
- **Until the folder exists:** the existing WordPress demo stays the public page. If IT access is not ready by 5 Dec 2026, we upload the single-file fallback to the same WordPress location (option 3) as a stopgap, and move to the folder when access arrives. What the fallback holds: see the 2026-12-02 amendment.

## Consequences

- Dependence on IUL IT for access and HTTP headers (CSP `frame-ancestors`, HSTS, cache headers); tracked as PRD O1.
- After the conference, the site stays at the same URL with a "past edition" banner (pattern from AIES) and the submission block removed.
- A future IUL conference deploys to `/conferences/{slug}/` from a copy of this repo.

## Amendment, 2026-12-02: what the fallback holds, and how it is built

The fallback is two files, not one Home file (PRD D10): `hai2027-ar.html` and `hai2027-en.html`, each with Home's opening and "Attending", the full call for papers, the Submit sections and the key dates, joined by in-file links. A Home-only file would have taken the call, which the demo already shows, offline.

- **Build:** `pnpm build:single` (`scripts/build-single.ts`) runs the same Astro components with `SINGLE_FILE=1` (file names instead of folders, the stylesheet inlined, no CSP meta), then `scripts/lib/single-file.ts` moves the icon, seal, fonts and scripts into the file and writes the file's own CSP. Each file carries only the fonts its language draws (about 375 KB for Arabic, 330 KB for English). CI builds both files on every PR and keeps them as the `single-file` artifact with their `SHA256SUMS`.
- **Policy:** WordPress serves the files from `iul.edu.lb`, where `'self'` would trust every upload on the university's site. The files trust no origin: `default-src 'none'`, `script-src` and `style-src` with only the hashes of their own code, `img-src data:`, `font-src data:`, `base-uri 'none'`. The built-site guard checks them under its `single-file` profile (`scripts/lib/dist-rules.ts`): nothing may load from the server, every in-file link must land on an id, and no inline script may import a module.
- **Address:** WordPress files an upload under the month it is made (`wp-content/uploads/2026/12/`). The canonical and language alternates point there, set once in `src/config/single-file.ts`; an upload in a later month changes that constant first. Duplicate names get a `-1` suffix, which would break the link between the two files, so an update deletes the old file before uploading the new one.
- **Runbook:** [`docs/runbooks/fallback-upload.md`](../../runbooks/fallback-upload.md): upload, checksum, replace, retire.

## Amendment, 2026-12-15: the address is a build setting

The site is handed over to IUL IT, who deploy it themselves, and the administration's own page now sits at `iul.edu.lb/hai2027/`, so the final folder is IT's choice. `astro.config.mjs` reads `site` and `base` from `SITE_ORIGIN` and `SITE_BASE`, falling back to `https://iul.edu.lb` and `/conferences/hai2027/`; the built-site guard adds the `SITE_ORIGIN` host to the link allowlist, since the pages' own canonical and share URLs name it. The web manifest uses relative `start_url` and `scope`. A build for `https://www.iul.edu.lb/hai2027/` passes the guard with no trace of the default path. Steps for IT: [deploy runbook](../../runbooks/deploy.md).
