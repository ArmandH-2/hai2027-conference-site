# Runbook: build and deploy the site on IUL's server

For IUL IT. The site is static: building it produces a folder of HTML, CSS, JavaScript, fonts and images, and deploying means copying that folder to the web server. There is no database, no server code and no login. Background: [ADR 0006](../architecture/adr/0006-hosting-and-deploy.md).

## 1. Choose the address

The site lives in a folder of a domain, for example `https://iul.edu.lb/conferences/hai2027/` (the default) or `https://www.iul.edu.lb/hai2027/`. Pick it before building: canonical links, language links, the sitemap and the share images all contain the full address, so a build only works at the address it was built for.

Two settings carry it:

| Variable | Meaning | Default |
|---|---|---|
| `SITE_ORIGIN` | Scheme and host, no path | `https://iul.edu.lb` |
| `SITE_BASE` | Folder under that host | `/conferences/hai2027/` |

Note: `https://www.iul.edu.lb/hai2027/` currently serves the administration's conference page on WordPress. Using that folder means replacing that page; agree on it with the administration first.

## 2. Build

Requirements: Node.js 24 and pnpm 10.34.6 (`corepack enable` installs the pinned pnpm). From the project folder:

```powershell
pnpm install --frozen-lockfile
$env:SITE_ORIGIN = 'https://www.iul.edu.lb'
$env:SITE_BASE = '/hai2027/'
pnpm build
```

On Linux or macOS: `SITE_ORIGIN=https://www.iul.edu.lb SITE_BASE=/hai2027/ pnpm build`. In Git Bash on Windows, prefix `MSYS_NO_PATHCONV=1`, or Git Bash rewrites `/hai2027/` into a Windows path.

Leave both variables unset to build for the default address. `SITE_ORIGIN` must be an IUL address: the build trusts it as the site's own host.

`pnpm build` type-checks, builds into `dist/` and then runs a guard over every page (security policy, links, language tags). It fails if anything is wrong. Do not deploy a build that failed.

## 3. Upload

Copy the **contents** of `dist/` into the chosen folder on the server, replacing what is there. Keep the folder structure (`ar/`, `en/`, `fr/`, `_astro/`, `og/` and the files at the top).

- `index.html` at the top redirects to the Arabic home page (`ar/`).
- `404.html` is the "page not found" page. Point the server's 404 for this folder at it (Apache: `ErrorDocument 404 /hai2027/404.html`, with your folder).
- Files in `_astro/` have a content hash in their name and never change; everything else may change on the next deploy.

## 4. Server headers (recommended)

Each page already carries its Content Security Policy as a meta tag. Some protections only work as HTTP headers ([threat model](../architecture/threat-model.md) T6):

| Header | Value |
|---|---|
| `Content-Security-Policy` | `frame-ancestors 'none'` (stops other sites from framing the pages) |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Strict-Transport-Security` | `max-age=31536000` (only if the whole domain is HTTPS) |
| `Cache-Control` on `_astro/*` | `public, max-age=31536000, immutable` |
| `Cache-Control` on `*.html` | `no-cache` |

Apache example for an `.htaccess` in the site folder (needs `mod_headers`):

```apache
Header always set Content-Security-Policy "frame-ancestors 'none'"
Header always set X-Content-Type-Options "nosniff"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
<FilesMatch "\.html$">
  Header set Cache-Control "no-cache"
</FilesMatch>
```

and in `_astro/.htaccess`: `Header set Cache-Control "public, max-age=31536000, immutable"`.

Search engines: `robots.txt` belongs to the domain root, not this folder. Add `Sitemap: <your address>sitemap-index.xml` to it, e.g. `Sitemap: https://www.iul.edu.lb/hai2027/sitemap-index.xml`.

## 5. Check

Open these and confirm each loads with its styles and fonts:

- `<address>` (redirects to the Arabic home page)
- `<address>en/` and `<address>fr/`
- `<address>ar/call-for-papers/`
- `<address>does-not-exist/` (shows the site's 404 page)

The "Submit an abstract" button must open `https://cmt3.research.microsoft.com/HAI2027`.

## 6. Roll back

Before uploading, rename the current folder (e.g. `hai2027-previous`) instead of overwriting it. To roll back, swap the names back.

## Updating content later

Text lives in YAML files under `src/content/pages/` (one per page and language), dates in `src/config/dates.ts`, links in `src/config/links.ts`. Edit, run `pnpm build` with the same two variables, and upload again. Adding a link to a new external site needs its host in `ALLOWED_HOSTS` in `src/config/links.ts`, or the build fails on purpose.

## Files not needed on IUL's side

`.github/workflows/preview.yml` publishes a review copy to the original team's preview domain. Delete it, or it will try to publish to that domain from IUL's repository. The other workflows (tests, security scans, Lighthouse) run on GitHub only and can be kept or removed.
