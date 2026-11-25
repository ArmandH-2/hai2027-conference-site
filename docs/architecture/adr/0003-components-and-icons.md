# ADR 0003: Starwind UI components and Tabler Icons

- Status: Accepted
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
