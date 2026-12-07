import {
  buildAbsoluteUrl,
  buildCanonical,
  DEFAULT_LOCAL_SITE_URL,
  normalizeSiteUrl,
  resolveSiteUrl,
} from './siteUrl';

describe('siteUrl', () => {
  it('normalizes valid http(s) URLs to origin only and rejects invalid ones', () => {
    expect(normalizeSiteUrl('https://www.example.com/path?a=1#h')).toBe('https://www.example.com');
    expect(normalizeSiteUrl('ftp://example.com')).toBeNull();
    expect(normalizeSiteUrl('')).toBeNull();
    expect(normalizeSiteUrl('not-a-url')).toBeNull();
  });

  it('resolves site URL from baseUrl, rootDomain, or local default', () => {
    expect(resolveSiteUrl({ baseUrl: 'https://www.example.com/' })).toBe('https://www.example.com');
    expect(resolveSiteUrl({ rootDomain: 'localhost:4000' })).toBe('http://localhost:4000');
    expect(resolveSiteUrl({})).toBe(DEFAULT_LOCAL_SITE_URL);
  });

  it('builds canonical URLs without query/hash/trailing slash and absolute URLs with query intact', () => {
    expect(buildCanonical('/planes/?ref=1#top', 'https://www.example.com')).toBe('https://www.example.com/planes');
    expect(buildCanonical('/', 'https://www.example.com')).toBe('https://www.example.com/');
    expect(buildAbsoluteUrl('/images/og.png?v=2', 'https://www.example.com')).toBe(
      'https://www.example.com/images/og.png?v=2',
    );
  });
});
