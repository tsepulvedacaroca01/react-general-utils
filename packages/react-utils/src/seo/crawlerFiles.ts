import type { HostKind } from './siteHost';
import { isIndexableSite } from './siteHost';
import { buildAbsoluteUrl, buildCanonical } from './siteUrl';

/** Prefijos por defecto bloqueados a rastreadores en el dominio raíz. */
export const DEFAULT_ROBOTS_DISALLOWED_PREFIXES: readonly string[] = [
  '/api/',
  '/_auth/',
  '/login',
  '/registro',
  '/recuperar-contrasena',
];

/** `robots.txt` completamente cerrado para tenants, staging, desarrollo o hosts no productivos. */
export const ROBOTS_CLOSED = 'User-agent: *\nDisallow: /\n';

/**
 * Genera `robots.txt` para un host. Solo abre rastreo y declara `Sitemap` en el dominio público
 * de producción (`kind === 'marketing'` y `siteUrl` coincide con `productionHost`).
 */
export function buildRobotsTxt({
  kind,
  siteUrl,
  productionHost,
  disallowedPrefixes = DEFAULT_ROBOTS_DISALLOWED_PREFIXES,
}: {
  kind: HostKind;
  siteUrl: string;
  productionHost: string;
  disallowedPrefixes?: readonly string[];
}): string {
  if (kind !== 'marketing' || !isIndexableSite(siteUrl, productionHost)) return ROBOTS_CLOSED;

  const lines = [
    'User-agent: *',
    'Allow: /',
    ...disallowedPrefixes.map((prefix) => `Disallow: ${prefix}`),
    '',
    `Sitemap: ${buildAbsoluteUrl('/sitemap.xml', siteUrl)}`,
  ];

  return `${lines.join('\n')}\n`;
}

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/**
 * Genera el `sitemap.xml` del sitio productivo con las rutas en `indexablePaths`,
 * o devuelve `null` para cualquier otro host/entorno.
 */
export function buildSitemapXml({
  kind,
  siteUrl,
  productionHost,
  indexablePaths,
}: {
  kind: HostKind;
  siteUrl: string;
  productionHost: string;
  indexablePaths: readonly string[];
}): string | null {
  if (kind !== 'marketing' || !isIndexableSite(siteUrl, productionHost)) return null;

  const urls = indexablePaths.map(
    (path) => `  <url>\n    <loc>${escapeXml(buildCanonical(path, siteUrl))}</loc>\n  </url>`,
  );

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}
