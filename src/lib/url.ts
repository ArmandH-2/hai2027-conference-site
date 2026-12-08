// One mailbox on the IUL domain: no second address (comma), whitespace, query or escapes that could redirect mail.
const SINGLE_IUL_MAILBOX = /^[^@,\s?%]+@iul\.edu\.lb$/i;
// One Lebanese number in international format: no extension, separator or other parameter that could dial elsewhere.
const LEBANESE_NUMBER = /^\+961\d{7,8}$/;

function parse(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

/**
 * True only for https URLs whose host exactly equals an allowed host, a
 * mailto to a single @iul.edu.lb address, or a tel to one Lebanese number. The WHATWG parser resolves tricks
 * like `host@evil.example` to the real host before we compare.
 */
export function isAllowedUrl(url: string, allowed: readonly string[]): boolean {
  const parsed = parse(url);
  if (!parsed) return false;

  if (parsed.protocol === 'mailto:') {
    return SINGLE_IUL_MAILBOX.test(parsed.pathname) && parsed.search === '';
  }
  if (parsed.protocol === 'tel:') {
    return LEBANESE_NUMBER.test(parsed.pathname) && parsed.search === '' && parsed.hash === '';
  }
  if (parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password || parsed.port) return false;

  const host = parsed.hostname.toLowerCase();
  if (host.endsWith('.')) return false;
  return allowed.includes(host);
}

/** Throws one Error naming every key whose URL is not allowed; null entries are unset and skipped. */
export function assertAllowedUrls(
  urls: Record<string, string | null>,
  allowed: readonly string[],
): void {
  const bad = Object.entries(urls)
    .filter(([, url]) => url !== null && !isAllowedUrl(url, allowed))
    .map(([key]) => key);
  if (bad.length > 0) {
    throw new Error(`URLs not on the hostname allowlist: ${bad.join(', ')}`);
  }
}

/** Hostname for display next to a link, so visitors see where it leads. */
export function domainOf(url: string): string {
  return new URL(url).hostname;
}
