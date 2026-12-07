import {
  classifyHost,
  getApexRedirectTarget,
  isIndexableSite,
  resolveRootDomain,
  shouldNoindex,
} from './siteHost';

describe('siteHost', () => {
  it('resolves root domain and classifies marketing, tenant, and other hosts', () => {
    expect(resolveRootDomain({ siteUrl: 'https://www.example.com' })).toBe('example.com');
    expect(classifyHost('www.example.com', 'example.com')).toBe('marketing');
    expect(classifyHost('example.com', 'example.com')).toBe('marketing');
    expect(classifyHost('acme.example.com', 'example.com')).toBe('tenant');
    expect(classifyHost('other.net', 'example.com')).toBe('other');
    expect(classifyHost('acme.localhost:3000', null)).toBe('tenant');
  });

  it('allows indexing only on production marketing host and allowlisted paths', () => {
    expect(isIndexableSite('https://www.example.com', 'www.example.com')).toBe(true);
    expect(isIndexableSite('https://staging.example.com', 'www.example.com')).toBe(false);

    expect(
      shouldNoindex({
        host: 'www.example.com',
        pathname: '/pricing/',
        productionHost: 'www.example.com',
        indexablePaths: ['/', '/pricing'],
        siteUrl: 'https://www.example.com',
      }),
    ).toBe(false);

    expect(
      shouldNoindex({
        host: 'acme.example.com',
        pathname: '/pricing',
        productionHost: 'www.example.com',
        indexablePaths: ['/', '/pricing'],
        siteUrl: 'https://www.example.com',
      }),
    ).toBe(true);
  });

  it('computes 308 apex redirect only from bare root domain to www', () => {
    expect(
      getApexRedirectTarget({
        host: 'example.com',
        pathAndQuery: '/pricing?utm=1',
        siteUrl: 'https://www.example.com',
      }),
    ).toBe('https://www.example.com/pricing?utm=1');

    expect(
      getApexRedirectTarget({
        host: 'www.example.com',
        pathAndQuery: '/pricing',
        siteUrl: 'https://www.example.com',
      }),
    ).toBeNull();

    expect(
      getApexRedirectTarget({
        host: 'acme.example.com',
        pathAndQuery: '/',
        siteUrl: 'https://www.example.com',
      }),
    ).toBeNull();
  });
});
