# Architecture overview

A static website. At build time, Astro turns typed content files into plain HTML, CSS and a few KB of JavaScript. The output is uploaded to a folder on the university's web server. In the browser there is no server code, database, login or cookie, and no third-party request. Everything that touches personal data happens on Microsoft's systems, reached by ordinary links.

## C4 level 1: system context

```mermaid
flowchart LR
  author([Prospective / accepted author])
  attendee([Attendee])
  org([Organizers: technical committee])
  team([Web team])

  site[HAI 2027 website<br/>static pages on iul.edu.lb]
  forms[(Microsoft Forms<br/>attendee registration)]
  cmt[(Microsoft CMT<br/>submissions and peer review)]
  mail[(conferences@iul.edu.lb<br/>IUL Microsoft 365 mailbox)]
  gh[(GitHub repository + Actions)]
  iul[(IUL web server<br/>serves /conferences/hai2027/)]

  author -->|reads| site
  attendee -->|reads| site
  site -.->|link| cmt
  site -.->|mailto link| mail
  author -->|submits| cmt
  attendee -->|registers| forms
  org -->|change requests| team
  team -->|edits content, reviews PRs| gh
  gh -->|build artefact| team
  team -->|uploads| iul
  iul -->|serves| site
```

## C4 level 2: containers

| Container | Technology | Responsibility | Holds personal data? |
|---|---|---|---|
| Content files | YAML/Markdown in `src/content/`, Zod schemas | All words, dates, links, people | Names and roles of committee members (published with their consent by the organizers) |
| Links config | `src/config/links.ts` | Every external URL, plus the hostname allowlist | No |
| Astro build | Astro (static output), Tailwind v4, Tabler Icons, Fontsource | Renders `dist/` per locale; validates content; checks links | No |
| CI | GitHub Actions | Build, tests, axe, Lighthouse budgets, link check, secret scan, dependency audit, CodeQL | No (no deploy secrets in CI unless ADR 0006's option B is chosen) |
| Static site | HTML/CSS/JS/fonts/images on the IUL server under `/conferences/hai2027/` | What visitors download | No |
| Browser runtime | ~1 KB scripts | Menu dialog, disclosure menus, days-left, next milestone | No (nothing stored, nothing sent) |
| Microsoft Forms / CMT | SaaS, IUL tenant / Microsoft Research | Collect submissions, registrations; review | Yes, outside our system |

## Trust boundaries

```mermaid
flowchart TB
  subgraph TB1[Boundary 1: repository and build, controlled by the web team]
    content[Content files] --> build[Astro build + CI checks] --> dist[dist/ artefact]
  end
  subgraph TB2[Boundary 2: IUL web server, controlled by IUL IT]
    served[/conferences/hai2027/ static files/]
  end
  subgraph TB3[Boundary 3: visitor's browser]
    page[Rendered page]
  end
  subgraph TB4[Boundary 4: Microsoft, controlled by IUL tenant admins / Microsoft]
    ms[Forms / CMT]
  end
  dist -->|manual or scripted upload| served
  served -->|HTTPS| page
  page -->|top-level navigation only, no data passed| ms
```

1. **Repository → build:** content is trusted only after review; schemas and the link allowlist turn content mistakes into build failures. Dependencies cross into this boundary through the lockfile.
2. **Build → IUL server:** whoever holds upload rights can change what visitors see. Credentials stay with named people (or a protected CI secret), never in the repo.
3. **Server → browser:** HTTPS; CSP restricts the page to same-origin resources.
4. **Browser → Microsoft:** plain links. No query parameters with personal data, no embedded iframes, no scripts from Microsoft on our pages.

## Data flow

- **Reading the site:** browser → IUL server (`GET` static files). IUL's server logs IP addresses and user agents (IUL's existing logging; we add nothing).
- **Submitting:** visitor clicks a link → the browser navigates to `cmt3.research.microsoft.com`. Our site sends no data with the navigation; `rel="noreferrer"` stops the referring URL from being sent.
- **Registering to attend:** same, to the organizers' Microsoft Form.
- **Contacting:** `mailto:` opens the visitor's own mail program.

The site stores nothing and sends nothing. There are no cookies, no localStorage, no analytics.

## Build-time guarantees (fail the build)

1. Content files match their schemas (dates are ISO dates, every locale has every key, URLs are URLs).
2. Every external URL in the built HTML has a hostname on the allowlist: `iul.edu.lb`, `forms.cloud.microsoft`, `forms.office.com`, `cmt3.research.microsoft.com`, `privacy.microsoft.com`, `www.openstreetmap.org` / `maps.google.com` (venue link), plus partner domains added with their entries. The only other link types are `mailto:` to one `@iul.edu.lb` address and `tel:` to one Lebanese number (`+961`, no extension).
3. No `<script>` with inline code, no inline `style` attributes, no `http:` URLs, no third-party `src`.
4. Every page has `lang`, `dir`, title, description, canonical and hreflang.

## Reuse for future IUL conferences

The repo is a template: everything conference-specific is in `src/content/` and `src/config/`. A future conference copies the repo, replaces content and brand tokens, and deploys to `/conferences/{slug}/`. No code changes are needed for a new title, dates, themes or committee.
