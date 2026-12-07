/**
 * Preferencia de modo de color (`light`, `dark`, `system`) y serialización mediante cookies
 * para mantener sincronizado el SSR con el cliente sin destello inicial.
 */

export type ColorMode = 'light' | 'dark';

export type ColorModePreference = ColorMode | 'system';

/** Preferencia elegida por la persona: `light`, `dark` o `system`. */
export const COLOR_MODE_COOKIE = 'color_mode';

/** Último esquema reportado por el sistema (`prefers-color-scheme`) cuando la preferencia es `system`. */
export const SYSTEM_COLOR_SCHEME_COOKIE = 'color_scheme';

/** Atributo en `<html>` con el modo resuelto. */
export const COLOR_MODE_ATTRIBUTE = 'data-color-mode';

/** Clase CSS de esquema que lee Highcharts para seleccionar sus colores claros u oscuros. */
export function highchartsSchemeClass(mode: ColorMode): string {
  return `highcharts-${mode}`;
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

/** Lee una cookie desde un header `Cookie` crudo sin dependencias externas. */
export function readCookie(cookieHeader: string | null | undefined, name: string): string | undefined {
  const part = cookieHeader
    ?.split(';')
    .find((candidate) => candidate.includes('=') && candidate.slice(0, candidate.indexOf('=')).trim() === name);
  const raw = part?.slice(part.indexOf('=') + 1).trim();
  let value = raw;

  try {
    value = raw === undefined ? raw : decodeURIComponent(raw);
  } catch {
    // Conservar el valor crudo ante escapes malformados.
  }

  return value;
}

/** Resuelve el modo de color que el servidor debe renderizar a partir del header `Cookie`. */
export function getColorModeFromCookieHeader(cookieHeader: string | null | undefined): ColorMode {
  const preference = parseColorModePreference(readCookie(cookieHeader, COLOR_MODE_COOKIE));
  const systemScheme = readCookie(cookieHeader, SYSTEM_COLOR_SCHEME_COOKIE);

  return resolveColorMode(preference, isColorMode(systemScheme) ? systemScheme : null);
}

/**
 * Serializa la cookie de preferencia para `document.cookie` (host-only, sin `Domain`,
 * para aislar cada subdominio).
 */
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
