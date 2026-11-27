// The e2e server: `astro preview` of the built site, over HTTPS. The shipped CSP carries
// upgrade-insecure-requests, which WebKit also applies to localhost, so over plain http it would fetch
// the stylesheet from https://localhost and test unstyled pages. The certificate exists only for this run;
// the build, its CSP and `pnpm preview` (used by Lighthouse and the link check) are unchanged.
import { preview } from 'astro';
import { selfSignedCertificate } from './self-signed.ts';

await preview({ vite: { preview: { https: selfSignedCertificate('localhost') } } });
