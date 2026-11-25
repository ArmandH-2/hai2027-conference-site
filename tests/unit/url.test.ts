import { describe, expect, it } from 'vitest';
import { assertAllowedUrls, domainOf, isAllowedUrl } from '../../src/lib/url';

const A = ['forms.cloud.microsoft', 'iul.edu.lb'] as const;

describe('isAllowedUrl', () => {
  it.each([
    ['https://forms.cloud.microsoft/r/x', true],
    ['https://FORMS.CLOUD.MICROSOFT/r/x', true],
    ['http://forms.cloud.microsoft/r/x', false],
    ['https://forms-cloud-microsoft.com/r/x', false],
    ['https://forms.cloud.microsoft.evil.example/r/x', false],
    ['https://forms.cloud.microsoft@evil.example/r/x', false],
    ['https://forms.cloud.microsoft./r/x', false],
    ['https://xn--frms-cloud-microsoft-6nb.com/', false],
    ['mailto:conferences@iul.edu.lb', true],
    ['mailto:conferences@evil.example', false],
    ['mailto:conferences@iul.edu.lb?cc=a@evil.example', false],
    ['mailto:conferences@iul.edu.lb.evil.example', false],
    ['javascript:alert(1)', false],
    ['not a url', false],
    ['https://user@forms.cloud.microsoft/r/x', false],
    ['https://forms.cloud.microsoft:8443/r/x', false],
    ['https://forms.cloud.microsoft:443/r/x', true],
    ['mailto:conferences@iul.edu.lb,other@evil.example', false],
    ['mailto:conferences%40iul.edu.lb', false],
  ])('isAllowedUrl(%s) is %s', (u, ok) => expect(isAllowedUrl(u, A)).toBe(ok));
});

describe('assertAllowedUrls', () => {
  it('lists every bad key', () =>
    expect(() =>
      assertAllowedUrls({ a: 'https://x.example/', b: null, c: 'http://iul.edu.lb/' }, A),
    ).toThrow(/a.*c/s));
  it('passes when all are allowed or null', () =>
    expect(() => assertAllowedUrls({ a: 'https://iul.edu.lb/', b: null }, A)).not.toThrow());
});

it('domainOf', () => expect(domainOf('https://forms.cloud.microsoft/r/x')).toBe('forms.cloud.microsoft'));
