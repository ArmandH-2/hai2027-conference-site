# Runbook: upload the single-file fallback to WordPress

Use this when the `/conferences/hai2027/` folder on `iul.edu.lb` does not exist yet (PRD O1) and the fallback goes live, or when a live fallback needs an update. Background: [ADR 0006](../architecture/adr/0006-hosting-and-deploy.md) (2026-12-02 amendment) and PRD D10.

**Who:** a web team member with a WordPress administrator account on `iul.edu.lb`. Uploading an `.html` file needs the `unfiltered_upload` capability; the account that uploaded the current demo has it.

**What goes up:** two files, always together: `hai2027-ar.html` and `hai2027-en.html`. They link to each other by file name, so both must sit in the same month folder under their exact names.

## 1. Check the month folder

WordPress files each upload under the month it is made: an upload on 4 December 2026 lands in `wp-content/uploads/2026/12/`. The files' canonical and language links point at that folder, set in `SINGLE_FILE_FOLDER` in `src/config/single-file.ts`.

If you are uploading in a different month than the one it names, change it in a pull request first, let CI pass and merge, then continue from the new build.

## 2. Get the files

Take them from CI, so the bytes you upload are the ones CI checked:

1. GitHub → Actions → CI → the latest green run on `main`.
2. Download the `single-file` artifact and unzip it. It holds `hai2027-ar.html`, `hai2027-en.html` and `SHA256SUMS`.

If CI is unavailable, build them from a clean checkout of `main` instead:

```powershell
pnpm install --frozen-lockfile
```

```powershell
pnpm build:single
```

The files and `SHA256SUMS` are then in `dist-single\`.

## 3. Verify the checksums

In the folder that holds the files:

```powershell
Get-FileHash hai2027-ar.html, hai2027-en.html -Algorithm SHA256 | Format-Table Hash, Path
```

```powershell
Get-Content SHA256SUMS
```

Each hash must match its line in `SHA256SUMS` (PowerShell prints it in capitals; compare the characters, not the case). Stop if one differs.

## 4. Upload

1. WordPress admin → **Media → Add New**.
2. Upload both files. Do not rename them.
3. Open each new item in the media library and read its **File URL**. It must be exactly:
   - `https://iul.edu.lb/wp-content/uploads/2026/12/hai2027-ar.html`
   - `https://iul.edu.lb/wp-content/uploads/2026/12/hai2027-en.html`

   (with the month from step 1). If WordPress added a suffix such as `hai2027-ar-1.html`, a file of that name was already there: delete the new upload permanently and follow "Replace the files" below.

## 5. Check the live files

Download each live file and compare its hash with `SHA256SUMS`:

```powershell
Invoke-WebRequest https://iul.edu.lb/wp-content/uploads/2026/12/hai2027-ar.html -OutFile "$env:TEMP\live-ar.html"
```

```powershell
Invoke-WebRequest https://iul.edu.lb/wp-content/uploads/2026/12/hai2027-en.html -OutFile "$env:TEMP\live-en.html"
```

```powershell
Get-FileHash "$env:TEMP\live-ar.html", "$env:TEMP\live-en.html" -Algorithm SHA256 | Format-Table Hash, Path
```

A different hash means something between WordPress and the visitor changed the file, usually a caching or minifying plugin. The page then loses its styles, because its policy only allows the exact code it was built with. Ask the WordPress administrator to exclude `/wp-content/uploads/*.html` from optimization, then check again.

Then open both URLs in a browser, on a phone and on a computer:

- the page is styled, in its fonts;
- the submission block shows the days left;
- the language link opens the other file;
- the navigation links jump to the call, Submit and the key dates;
- the developer console (F12) shows no Content Security Policy errors.

## 6. Point people to it

Every link to the old demo (`wp-content/uploads/2026/11/iul-ai-humanity-conference-2027.html`) on the university's site, in announcements and in call emails should move to the Arabic file. Ask the organizers, through the technical committee chair, whether to delete the old demo: two different versions online invite confusion about which is official (threat model T2).

Record the upload in the PR or issue that asked for it: date, who uploaded, both URLs and both hashes.

## Replace the files

WordPress never overwrites a media file: a new upload with a taken name gets a `-1` suffix, which breaks the link between the two files. So an update deletes before it uploads:

1. Build and verify the new files (steps 1 to 3).
2. Media library → each old file → **Delete permanently**. Both files are rebuilt together, so replace both.
3. Upload the new files (step 4) and check them (step 5).

The URLs are offline for the minute between delete and upload. Do not install a "replace media" plugin on the university's site for this.

## Retire the fallback

Once the `/conferences/hai2027/` folder is live (the deploy runbook, written when IUL IT answers PRD O1), ask IUL IT to redirect the two file URLs permanently (301) to `https://iul.edu.lb/conferences/hai2027/ar/` and `/en/`, so links shared during the fallback period keep working. Without redirects, delete both files and update the links from step 6.
