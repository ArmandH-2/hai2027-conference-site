import astroConfig from '../../astro.config.mjs';
import { pagePath, staticPaths } from '../../src/lib/routes.ts';

// routes.ts has no Astro base when run in plain Node, so add the configured one.
const BASE = (astroConfig.base ?? '/').replace(/\/$/, '');

/** The root page, which redirects to the default locale. */
export const ROOT = `${BASE}/`;

/** Every content page (all locales), from the same list the site builds from. */
export const CONTENT_ROUTES = staticPaths().map(({ props }) => BASE + pagePath(props.locale, props.page));
