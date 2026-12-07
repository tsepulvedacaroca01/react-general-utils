import {
  buildGtmBootstrap,
  normalizeGtmId,
  shouldLoadAnalytics,
  shouldOfferConsent,
} from './analytics';

describe('seo/analytics', () => {
  const ctx = {
    gtmId: 'GTM-TEST1234',
    productionHost: 'www.example.com',
    siteUrl: 'https://www.example.com',
    analyticsPaths: ['/', '/pricing'],
    consentPaths: ['/', '/pricing', '/privacy'],
  };

  it('normalizes valid GTM IDs and rejects malformed values', () => {
    expect(normalizeGtmId(' gtm-abcd1234 ')).toBe('GTM-ABCD1234');
    expect(normalizeGtmId('invalid')).toBeNull();
    expect(normalizeGtmId(undefined)).toBeNull();
  });

  it('loads analytics only on production marketing host and allowed paths', () => {
    expect(shouldLoadAnalytics('www.example.com', '/pricing/?ref=1', ctx)).toBe(true);
    expect(shouldLoadAnalytics('www.example.com', '/privacy', ctx)).toBe(false);
    expect(shouldLoadAnalytics('acme.example.com', '/', ctx)).toBe(false);
    expect(shouldLoadAnalytics('www.example.com', '/', { ...ctx, siteUrl: 'https://staging.example.com' })).toBe(
      false,
    );
  });

  it('offers consent on analytics and privacy paths', () => {
    expect(shouldOfferConsent('www.example.com', '/privacy', ctx)).toBe(true);
    expect(shouldOfferConsent('www.example.com', '/login', ctx)).toBe(false);
  });

  it('builds a safe GTM bootstrap script for valid IDs', () => {
    expect(buildGtmBootstrap('GTM-ABCD1234')).toContain("dataLayer','GTM-ABCD1234'");
    expect(buildGtmBootstrap('bad')).toBeNull();
  });
});
