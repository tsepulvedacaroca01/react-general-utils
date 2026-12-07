/** Nombre por defecto de la cookie first-party que recuerda la elección de analítica. */
export const DEFAULT_CONSENT_COOKIE = 'analytics_consent';

/** Duración del consentimiento: 12 meses en segundos. */
export const CONSENT_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

export type ConsentChoice = 'granted' | 'denied';

/**
 * Lee la elección de consentimiento desde un header `Cookie` o `document.cookie`,
 * devolviendo `null` cuando no existe o contiene un valor no reconocido.
 */
export function parseConsent(
  cookieHeader: string | null | undefined,
  cookieName: string = DEFAULT_CONSENT_COOKIE,
): ConsentChoice | null {
  if (!cookieHeader) return null;

  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');

    if (separator === -1) continue;
    if (part.slice(0, separator).trim() !== cookieName) continue;

    const value = part.slice(separator + 1).trim();

    return value === 'granted' || value === 'denied' ? value : null;
  }

  return null;
}

/** Serializa la cookie de consentimiento para `document.cookie` (first-party, 12 meses, `SameSite=Lax`). */
export function buildConsentCookie(
  choice: ConsentChoice,
  { secure, cookieName = DEFAULT_CONSENT_COOKIE }: { secure: boolean; cookieName?: string },
): string {
  return `${cookieName}=${choice}; Max-Age=${CONSENT_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${secure ? '; Secure' : ''}`;
}

/** GTM se carga solo si la página permite analítica y el visitante otorgó consentimiento explícito. */
export function shouldLoadGtm({
  allowed,
  consent,
}: {
  allowed: boolean;
  consent: ConsentChoice | null;
}): boolean {
  return allowed && consent === 'granted';
}

/** Muestra el banner cuando la página admite consentimiento y aún no hay elección o se abrió el panel. */
export function shouldShowConsentBanner({
  allowed,
  consent,
  preferencesOpen,
}: {
  allowed: boolean;
  consent: ConsentChoice | null;
  preferencesOpen: boolean;
}): boolean {
  return allowed && (consent === null || preferencesOpen);
}

/** Aviso informativo cuando se revoca un consentimiento previamente otorgado. */
export function getConsentNotice(previous: ConsentChoice | null, next: ConsentChoice): string | null {
  if (previous === 'granted' && next === 'denied') {
    return 'Listo. Dejaremos de cargar la analítica; el cambio se aplica al recargar la página.';
  }

  return null;
}
