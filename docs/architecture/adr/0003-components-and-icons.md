# ADR 0003: Starwind UI components and Tabler Icons

- Status: Accepted; amended 2026-11-26 (Starwind dropped, see the amendment)
- Date: 2026-11-25

## Context

The owner asked for proper, maintained libraries instead of hand-made UI assets. The site is static with a 10 KB JavaScript budget, so React/Vue component libraries (Radix, shadcn/ui, Headless UI) would force a framework runtime and hydration onto pages that barely need interaction. We need: buttons, badges, cards, alerts, accordions, tables, a mobile menu sheet, disclosure menus, all accessible and RTL-correct. We need one icon set covering conference facts (calendar, venue, upload, video, ticket, people).

## Options (components)

1. **shadcn/ui or Radix** via React islands. Excellent accessibility, but adds React (~45 KB) for a menu and an accordion.
2. **daisyUI** (Tailwind plugin, CSS only). No JS, RTL support, but class-based theming fights our token system and the look is recognisably generic.
3. **Starwind UI**: Astro-native components in the shadcn/ui style, Tailwind CSS v4, vanilla-JS behaviour only where needed, documented RTL support, installed by a CLI that copies source into the repo.
4. **Hand-made components on native HTML** only. Lightest, but it's the "hand-made" approach the owner asked us to avoid, and accessibility would rest on our own testing alone.

## Decision

**Starwind UI** for generic components, mapped to our tokens in one theme file, with **native HTML behaviour preferred** where the platform already provides it (`<details>` for accordions, `<dialog>` for the mobile menu, links styled as buttons). Conference-specific components (submission panel, timeline, theme cards, legal articles) are ours, built on Starwind's primitives and tokens.

**Tabler Icons** (`@tabler/icons`, MIT) as the only icon set, inlined as SVG at build time.

## Why

- Starwind is built for exactly our stack (Astro + Tailwind v4) and ships zero framework runtime.
- Copy-in model: the component code lives in our repo, is reviewed like our code, and cannot change under us through a package update (a supply-chain plus).
- Its default icon set is Tabler, so choosing Tabler means one consistent icon style across library and custom components.
- Tabler is large (5,000+), actively maintained, and covers every icon we need, including `calendar-event`, `file-upload`, `video`, `ticket`, `users-group`, `shield-check`.

## Consequences

- Starwind's community is smaller than shadcn's (context7 reputation "medium"). Mitigation: we own the copied code; if the project stalls, nothing breaks.
- Each component added through the CLI is reviewed for RTL (logical properties) and accessibility before use.
- Icon choices are recorded in [design-system.md §5](../../design/design-system.md); new icons must come from Tabler.

## Amendment, 2026-11-26: no component library

The owner asked for "max professionalism, no components or stuff that scream AI", and the project adopted a binding rulebook ([anti-slop-rules.md](../../design/anti-slop-rules.md)). It bans pills and badges, card grids and striped notices. After those bans, Starwind would supply only a button and a table, and its shadcn-style defaults are the look the rulebook exists to avoid.

Decision: **Starwind UI is dropped.** Buttons and tables are styled directly on native `<a>`, `<button>` and `<table>` elements with our tokens; accordions stay native `<details>` and the mobile menu a native `<dialog>`. Tabler Icons stays as the only icon set, now limited to action icons (design-system §5).

Consequences: two small, reviewed style blocks replace a copied library and its `tailwind-variants` and `tailwind-merge` dependencies. Accessibility rests on native element behaviour plus our axe and keyboard tests (ADR 0007). The original reason for choosing a library ("proper, maintained libraries instead of hand-made UI") still holds for anything with real behaviour: if a future need goes beyond native HTML, a maintained library is evaluated first.

Update 2026-12-09: the disclosure navigation menus named above no longer exist. The header is seven flat links and `src/scripts/disclosure.ts` was deleted (PRD D12). Native `<details>` accordions remain for themes.
