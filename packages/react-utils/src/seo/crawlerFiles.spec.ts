import { buildRobotsTxt, buildSitemapXml, ROBOTS_CLOSED } from './crawlerFiles';

describe('seo/crawlerFiles', () => {
  it('closes robots.txt for tenants and non-production environments', () => {
    expect(
      buildRobotsTxt({
        kind: 'tenant',
        siteUrl: 'https://www.example.com',
        productionHost: 'www.example.com',
      }),
    ).toBe(ROBOTS_CLOSED);

    expect(
      buildRobotsTxt({
        kind: 'marketing',
        siteUrl: 'https://staging.example.com',
        productionHost: 'www.example.com',
      }),
    ).toBe(ROBOTS_CLOSED);
  });

  it('opens robots.txt and builds sitemap.xml only on production marketing host', () => {
    const robots = buildRobotsTxt({
      kind: 'marketing',
      siteUrl: 'https://www.example.com',
      productionHost: 'www.example.com',
      disallowedPrefixes: ['/api/', '/login'],
    });
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain('Sitemap: https://www.example.com/sitemap.xml');

    const sitemap = buildSitemapXml({
      kind: 'marketing',
      siteUrl: 'https://www.example.com',
      productionHost: 'www.example.com',
      indexablePaths: ['/', '/pricing'],
    });
    expect(sitemap).toContain('<loc>https://www.example.com/</loc>');
    expect(sitemap).toContain('<loc>https://www.example.com/pricing</loc>');

    expect(
      buildSitemapXml({
        kind: 'tenant',
        siteUrl: 'https://www.example.com',
        productionHost: 'www.example.com',
        indexablePaths: ['/'],
      }),
    ).toBeNull();
  });
});
