import { normalizeSiteUrl } from './siteUrl';

export type HostKind =
  /** Dominio raíz (`example.com`, `www.example.com`): sitio público de marketing. */
  | 'marketing'
  /** Subdominio de cliente (`acme.example.com`): aplicación privada multi-tenant. */
  | 'tenant'
  /** Cualquier otro host (IP, URL de vista previa, health check). */
  | 'other';

const isLocalHostName = (hostname: string) => hostname === 'localhost' || hostname.endsWith('.localhost');

const stripPort = (host: string) => host.replace(/:\d+$/, '');

/**
 * Resuelve el dominio raíz bajo el cual conviven el sitio público y sus subdominios tenant.
 */
export function resolveRootDomain({
  rootDomain,
  siteUrl,
}: {
  rootDomain?: string | null;
  siteUrl?: string | null;
}): string | null {
  const explicit = rootDomain?.trim().toLowerCase();

  if (explicit) return explicit;

  const origin = normalizeSiteUrl(siteUrl);

  if (!origin) return null;

  return new URL(origin).host.replace(/^www\./, '');
}

/** Clasifica el `Host` entrante como sitio público (`marketing`), `tenant` u `other`. */
export function classifyHost(host: string | null | undefined, rootDomain: string | null | undefined): HostKind {
  const value = host?.trim().toLowerCase();
  const root = rootDomain?.trim().toLowerCase();

  if (!value) return 'other';

  const comparable = root && !root.includes(':') ? stripPort(value) : value;

  if (root) {
    if (comparable === root || comparable === `www.${root}`) return 'marketing';

    return comparable.endsWith(`.${root}`) ? 'tenant' : 'other';
  }

  const hostname = stripPort(value);

  if (hostname === 'localhost') return 'marketing';

  return hostname.endsWith('.localhost') ? 'tenant' : 'other';
}

/**
 * Devuelve `true` solo cuando `siteUrl` corresponde exactamente al host canónico de producción
 * (`productionHost`), impidiendo indexar staging, desarrollo o URLs de preview.
 */
export function isIndexableSite(
  siteUrl: string | null | undefined,
  productionHost: string | null | undefined,
): boolean {
  const expected = productionHost?.trim().toLowerCase();
  if (!expected) return false;

  const origin = normalizeSiteUrl(siteUrl);

  return origin !== null && new URL(origin).host.toLowerCase() === expected;
}

/**
 * Determina si una respuesta debe llevar `X-Robots-Tag: noindex, nofollow`.
 * Solo las rutas en `indexablePaths` servidas en el dominio de marketing de producción son indexables.
 */
export function shouldNoindex({
  host,
  pathname,
  productionHost,
  indexablePaths,
  rootDomain,
  siteUrl,
}: {
  host: string | null | undefined;
  pathname: string;
  productionHost: string | null | undefined;
  indexablePaths: readonly string[];
  rootDomain?: string | null;
  siteUrl?: string | null;
}): boolean {
  if (!isIndexableSite(siteUrl, productionHost)) return true;
  if (classifyHost(host, resolveRootDomain({ rootDomain, siteUrl })) !== 'marketing') return true;

  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  return !indexablePaths.includes(clean);
}

/**
 * Devuelve el destino de redirección 308 desde el dominio apex (`example.com/ruta`) hacia el
 * host canónico `www.example.com/ruta`, o `null` cuando no corresponde redirigir.
 */
export function getApexRedirectTarget({
  host,
  pathAndQuery,
  rootDomain,
  siteUrl,
}: {
  host: string | null | undefined;
  pathAndQuery: string;
  rootDomain?: string | null;
  siteUrl?: string | null;
}): string | null {
  const origin = normalizeSiteUrl(siteUrl);
  const root = resolveRootDomain({ rootDomain, siteUrl });
  const value = host?.trim().toLowerCase();

  if (!origin || !root || !value) return null;

  const siteHost = new URL(origin).host;
  const rootHostname = stripPort(root);

  if (isLocalHostName(rootHostname) || isLocalHostName(stripPort(siteHost))) return null;
  if (siteHost !== `www.${root}`) return null;
  if ((root.includes(':') ? value : stripPort(value)) !== root) return null;

  return `${origin}${pathAndQuery.startsWith('/') ? pathAndQuery : `/${pathAndQuery}`}`;
}
