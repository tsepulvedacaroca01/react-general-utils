/**
 * Preferencia de modo de color (`light` / `dark` / `system`) y serialización SSR vía cookies.
 */

export type ColorMode = 'light' | 'dark';

export type ColorModePreference = ColorMode | 'system';

/** Cookie por defecto para la elección del usuario (`light`, `dark` o `system`). */
export const COLOR_MODE_COOKIE = 'color_mode';

/** Cookie por defecto para el último esquema reportado por `prefers-color-scheme`. */
export const SYSTEM_COLOR_SCHEME_COOKIE = 'color_scheme';

/** Atributo en `<html>` con el modo resuelto. */
export const COLOR_MODE_ATTRIBUTE = 'data-color-mode';

/** Clase auxiliar de esquema para integraciones externas (p. ej. librerías de gráficos). */
export function schemeClass(mode: ColorMode, prefix = 'color-mode'): string {
  return `${prefix}-${mode}`;
}

export const DEFAULT_COLOR_MODE_PREFERENCE: ColorModePreference = 'light';

const COLOR_MODE_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

export const COLOR_MODE_PREFERENCES: readonly ColorModePreference[] = ['light', 'dark', 'system'];

export function isColorMode(value: unknown): value is ColorMode {
  return value === 'light' || value === 'dark';
}

export function parseColorModePreference(value: unknown): ColorModePreference {
  if (isColorMode(value) || value === 'system') return value;

  return DEFAULT_COLOR_MODE_PREFERENCE;
}

export function resolveColorMode(
  preference: ColorModePreference,
  systemScheme: ColorMode | null | undefined,
): ColorMode {
  if (preference === 'system') return systemScheme ?? 'light';

  return preference;
}

/** Lee una cookie desde una cabecera `Cookie` cruda (sin dependencias en servidor). */
export function readCookie(cookieHeader: string | null | undefined, name: string): string | undefined {
  const part = cookieHeader
    ?.split(';')
    .find((candidate) => candidate.includes('=') && candidate.slice(0, candidate.indexOf('=')).trim() === name);
  const raw = part?.slice(part.indexOf('=') + 1).trim();
  let value = raw;

  try {
    value = raw === undefined ? raw : decodeURIComponent(raw);
  } catch {
    // Mantiene el valor crudo si el escape está mal formado.
  }

  return value;
}

export type CookieColorModeOptions = {
  cookieName?: string;
  systemCookieName?: string;
};

/** Resuelve el modo que debe renderizar el servidor a partir de la cabecera `Cookie`. */
export function getColorModeFromCookieHeader(
  cookieHeader: string | null | undefined,
  options: CookieColorModeOptions = {},
): ColorMode {
  const { cookieName = COLOR_MODE_COOKIE, systemCookieName = SYSTEM_COLOR_SCHEME_COOKIE } = options;
  const preference = parseColorModePreference(readCookie(cookieHeader, cookieName));
  const systemScheme = readCookie(cookieHeader, systemCookieName);

  return resolveColorMode(preference, isColorMode(systemScheme) ? systemScheme : null);
}

/** Serializa una cookie host-only (`Path=/; SameSite=Lax`) para `document.cookie`. */
export function serializeColorModeCookie(name: string, value: string, secure: boolean): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    `Max-Age=${COLOR_MODE_COOKIE_MAX_AGE}`,
    'SameSite=Lax',
  ];

  if (secure) parts.push('Secure');

  return parts.join('; ');
}
