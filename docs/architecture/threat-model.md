# Threat model

Scope: the static HAI 2027 website, its repository and build, and its links to Microsoft Forms and CMT. Method: STRIDE per element, sized for a site with no backend and no personal data. Last reviewed 26 Nov 2026 (design time; T2 revised when the on-page domain statements were dropped).

## What we protect

1. **Authors' trust in the submission path.** If a visitor can be sent to a fake form, attackers collect papers, personal data and Microsoft credentials. This is the highest-value asset.
2. **Integrity of official information:** dates, rules, committee names, the submission link.
3. **The university's reputation and domain.**
4. **Visitors' privacy:** no tracking without consent; no data collected.

## Attackers

- Phishers targeting academics with fake conference and journal emails (common and well documented).
- Opportunistic attackers scanning for vulnerable web servers and outdated libraries.
- Supply-chain attackers via npm packages or GitHub Actions.
- An insider mistake: wrong link pasted, typo in a date, credentials shared in chat.

## Threats and mitigations

| # | Threat (STRIDE) | Where | Mitigation | Residual risk |
|---|---|---|---|---|
| T1 | **Tampering:** someone changes the submission link in the repo to a lookalike (`forms-cloud-microsoft.com`) | Content / build | Links live in one file; build fails if any external hostname is not on the allowlist; PRs need a second reviewer; `main` is protected | Low |
| T2 | **Spoofing:** a phishing email links to a lookalike site that copies ours | Outside our system | (1) The build-time hostname allowlist (T1): every submit link on the genuine site goes to the real Microsoft host. (2) The site is served over HTTPS on `iul.edu.lb`, so the browser's address bar shows the university's domain. (3) The organizers announce the one official URL only through IUL's own channels and never link to copies (PRD O11). (4) On the Submit page, which is about submission, a security note: "This website never asks for a password. Submit only through the form linked on this page, on forms.cloud.microsoft, and ignore emails that ask you to submit anywhere else" (address from config). The site no longer has an "official website" strip or a domain caption under buttons (dropped 26 Nov 2026, rulebook V21): on-page text cannot defend against a clone, because a lookalike copies the sentence word for word. | Medium (unchanged: we cannot stop copies, and a visitor who ignores the address bar and the announced URL can still be fooled) |
| T3 | **Tampering:** the live files on the server are altered (server compromise, stolen upload credentials) | IUL server | Upload credentials held by named people only, never in the repo or chat; if CI deploys, the key lives in a protected GitHub environment with required reviewers; IUL IT owns server hardening (PRD O1); the build output is reproducible from a tagged commit so a tampered file can be detected by diffing | Medium (depends on IUL server hygiene) |
| T4 | **Tampering / Elevation:** malicious npm package or GitHub Action injects code into the build output | Build | Few dependencies, all well maintained (ADR 0001/0003/0004); `pnpm` lockfile with integrity hashes; Dependabot; `pnpm audit` in CI; GitHub Actions pinned by commit SHA; the CSP (T5) blocks any injected third-party script from loading resources; CI check that the build output contains no third-party URLs | Low |
| T5 | **Information disclosure / Tampering:** script injection (XSS) through content | Browser | All content is static and authored by the team; Astro escapes text by default; `set:html` is banned except for the reviewed Markdown renderer; **CSP via `<meta http-equiv>`**: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests`. Astro set to emit no inline scripts or styles (`build.inlineStylesheets: 'never'`; scripts bundled to files), or Astro's hash-based CSP feature if the installed version supports it; CI fails on inline code | Low |
| T6 | **Spoofing (clickjacking):** a hostile page frames ours to borrow its credibility | Browser | `frame-ancestors 'none'` cannot be set in a meta tag; ask IUL IT to send it as a header together with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and HSTS (PRD O1). The site has no actions to hijack, so impact is limited to credibility | Low until the header is set |
| T7 | **Information disclosure:** tracking visitors without consent | Browser | No analytics, no cookies, no third-party requests at all (fonts self-hosted, no CDN, no map or video embeds). Any future analytics requires a new ADR, a cookieless self-hosted tool, and a consent review | None today |
| T8 | **Information disclosure:** personal data collected or leaked by the site | Site | The site has no forms and no storage. Registration and submission happen on Microsoft systems under IUL's tenant. Links never carry personal data in query strings. Committee names are published by the organizers | None on our side |
| T9 | **Information disclosure:** secrets committed to the repo (upload password, tokens) | Repo | No secrets needed to build; gitleaks secret scanning in CI and as a pre-commit hook; GitHub push protection enabled | Low |
| T10 | **Denial of service** | IUL server | Static files are cheap to serve; DoS protection is IUL IT's responsibility. The temporary preview host (ADR 0006) is a CDN | Accepted |
| T11 | **Repudiation:** nobody knows who changed a date | Repo | Every change is a reviewed PR with a Conventional Commit message; deployments are logged (tag + who uploaded) in the deploy runbook | Low |
| T12 | **Spoofing:** stale preview/temporary site indexed and shared as "the" site | Temporary host | Preview builds carry `noindex` and a visible "Preview, not the official site" banner; the preview URL is not announced publicly | Low |
| T13 | **Tampering:** wrong or outdated official information (insider error) | Content | Single source per fact (one dates file, one links file); schemas; "last updated" on every page; organizer sign-off recorded in the PR for date and link changes | Low |
| T14 | **Spoofing via email:** `mailto:` address harvested and spoofed | Email | Role mailbox `conferences@iul.edu.lb` on IUL's Microsoft 365 (SPF/DKIM/DMARC are IUL IT's; ask to confirm DMARC is enforced, PRD O1) | Medium, outside our control |

## Security review gates

- **Design:** this document (done).
- **Each PR:** CI (secret scan, dependency audit, CodeQL JavaScript analysis, link allowlist, CSP/inline check) + human review.
- **Before merge of the implementation:** security review and code review of the branch diff.
- **Before launch and before each milestone release:** full audit of the built site (headers, CSP, links, third-party requests, accessibility) against this model.
