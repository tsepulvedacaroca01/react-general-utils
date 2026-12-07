import type { HostKind } from './siteHost';
import { classifyHost, isIndexableSite, resolveRootDomain } from './siteHost';

/** Rutas públicas por defecto autorizadas para cargar analítica (nunca rutas con tokens). */
export const DEFAULT_ANALYTICS_PATHS: readonly string[] = ['/'];

/** Rutas públicas por defecto donde se puede presentar el banner de consentimiento de cookies. */
export const DEFAULT_CONSENT_PATHS: readonly string[] = ['/', '/politica-privacidad'];

const GTM_ID_PATTERN = /^GTM-[A-Z0-9]{4,12}$/;

/** Valida y normaliza un identificador público de Google Tag Manager (`GTM-XXXXXXX`), o devuelve `null`. */
export function normalizeGtmId(raw: string | null | undefined): string | null {
  const value = raw?.trim().toUpperCase();

  return value && GTM_ID_PATTERN.test(value) ? value : null;
}

export type AnalyticsContext = {
  gtmId?: string | null;
  productionHost?: string | null;
  rootDomain?: string | null;
  siteUrl?: string | null;
  analyticsPaths?: readonly string[];
  consentPaths?: readonly string[];
};

function cleanPath(path: string): string {
  const [withoutHash = ''] = path.split('#');
  const [pathname = ''] = withoutHash.split('?');
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  return clean || '/';
}

function isAnalyticsSite(
  host: string | null | undefined,
  { gtmId, productionHost, rootDomain, siteUrl }: AnalyticsContext,
): boolean {
  if (!normalizeGtmId(gtmId)) return false;
  if (!isIndexableSite(siteUrl, productionHost)) return false;

  const kind: HostKind = classifyHost(host, resolveRootDomain({ rootDomain, siteUrl }));

  return kind === 'marketing';
}

/**
 * Decide si corresponde cargar Google Tag Manager: requiere un ID válido, el sitio de producción,
 * el dominio público de marketing (nunca un tenant) y una ruta permitida en `analyticsPaths`.
 */
export function shouldLoadAnalytics(
  host: string | null | undefined,
  path: string,
  context: AnalyticsContext,
): boolean {
  const allowedPaths = context.analyticsPaths ?? DEFAULT_ANALYTICS_PATHS;

  return isAnalyticsSite(host, context) && allowedPaths.includes(cleanPath(path));
}

/**
 * Decide si la página debe mostrar el banner/preferencias de consentimiento de cookies.
 */
export function shouldOfferConsent(
  host: string | null | undefined,
  path: string,
  context: AnalyticsContext,
): boolean {
  const allowedPaths = context.consentPaths ?? DEFAULT_CONSENT_PATHS;

  return isAnalyticsSite(host, context) && allowedPaths.includes(cleanPath(path));
}

/**
 * Genera el snippet estándar de arranque de Google Tag Manager para un contenedor validado,
 * o `null` si el identificador no cumple el formato esperado.
 */
export function buildGtmBootstrap(rawId: string | null | undefined): string | null {
  const id = normalizeGtmId(rawId);

  if (!id) return null;

  return (
    "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});" +
    "var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;" +
    "j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);" +
    `})(window,document,'script','dataLayer','${id}');`
  );
}
