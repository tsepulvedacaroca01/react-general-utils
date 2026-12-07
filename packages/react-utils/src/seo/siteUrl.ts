/** Origen por defecto en desarrollo local cuando no se configura una URL pública. */
export const DEFAULT_LOCAL_SITE_URL = 'http://localhost:3000';

/**
 * Normaliza una URL absoluta HTTP(S) a su origen puro (`https://www.example.com/path?x=1` ->
 * `https://www.example.com`), o devuelve `null` si está vacía o es inválida.
 */
export function normalizeSiteUrl(raw: string | null | undefined): string | null {
  const value = raw?.trim();

  if (!value) return null;

  try {
    const url = new URL(value);

    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

    return `${url.protocol}//${url.host}`;
  } catch {
    return null;
  }
}

/**
 * Resuelve el origen canónico del sitio: prioriza `baseUrl`, luego `http://<rootDomain>`,
 * y finalmente `DEFAULT_LOCAL_SITE_URL`.
 */
export function resolveSiteUrl({
  baseUrl,
  rootDomain,
}: {
  baseUrl?: string | null;
  rootDomain?: string | null;
}): string {
  const fromBase = normalizeSiteUrl(baseUrl);

  if (fromBase) return fromBase;

  const root = rootDomain?.trim().toLowerCase();

  return normalizeSiteUrl(root ? `http://${root}` : null) ?? DEFAULT_LOCAL_SITE_URL;
}

/**
 * Construye la URL canónica de una ruta: absoluta, sin query ni fragmento, sin barra final
 * salvo en la raíz (`https://www.example.com/`).
 */
export function buildCanonical(path: string, siteUrl: string): string {
  const origin = normalizeSiteUrl(siteUrl) ?? DEFAULT_LOCAL_SITE_URL;
  const [withoutHash = ''] = path.split('#');
  const [pathname = ''] = withoutHash.split('?');
  const clean = `/${pathname}`.replace(/\/{2,}/g, '/').replace(/(.)\/+$/, '$1');

  return `${origin}${clean}`;
}

/** Construye una URL absoluta para activos públicos manteniendo el query string tal cual. */
export function buildAbsoluteUrl(path: string, siteUrl: string): string {
  const origin = normalizeSiteUrl(siteUrl) ?? DEFAULT_LOCAL_SITE_URL;

  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}
