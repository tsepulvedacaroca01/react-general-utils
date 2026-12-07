/**
 * Adaptación WCAG de colores arbitrarios (etiquetas, categorías, acentos fuera del tema)
 * en modo oscuro. En modo claro se devuelven intactos; en modo oscuro se mezclan hacia blanco
 * lo justo para garantizar legibilidad sobre la superficie oscura.
 */
import type { Theme } from '@mui/material/styles';
import { alpha, getContrastRatio } from '@mui/material/styles';

/** Contraste mínimo WCAG AA para texto normal. */
export const TEXT_CONTRAST = 4.5;

function parseHex(color: string): [number, number, number] | null {
  const hex = color.trim().replace(/^#/, '');
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;

  if (!/^[0-9a-f]{6}$/i.test(full)) return null;

  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

function toHex(rgb: number[]): string {
  return `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

/** Mezcla `color` hacia `target` (`amount`: 0 = `color`, 1 = `target`). Solo acepta hex. */
export function mixHex(color: string, target: string, amount: number): string {
  const from = parseHex(color);
  const to = parseHex(target);

  if (!from || !to) return color;

  return toHex(from.map((value, i) => value + (to[i] - value) * amount));
}

/**
 * Devuelve la versión más cercana a `color` (mezclada hacia blanco o negro según el fondo)
 * que alcance al menos `minRatio` de contraste sobre `background`. Si no es hex, se devuelve tal cual.
 */
export function ensureContrast(color: string, background: string, minRatio = TEXT_CONTRAST): string {
  if (!parseHex(color) || !parseHex(background)) return color;

  if (getContrastRatio(color, background) >= minRatio) return color;

  const towards =
    getContrastRatio('#ffffff', background) >= getContrastRatio('#000000', background) ? '#ffffff' : '#000000';

  for (let step = 1; step <= 20; step += 1) {
    const candidate = mixHex(color, towards, step / 20);

    if (getContrastRatio(candidate, background) >= minRatio) return candidate;
  }

  return towards;
}

/** Devuelve `color` legible sobre `theme.palette.background.paper` (intacto en modo claro). */
export function readableColor(theme: Theme, color: string): string {
  if (theme.palette.mode !== 'dark') return color;

  return ensureContrast(color, theme.palette.background.paper);
}

/** Fondo suavemente tintado de `color` (chips, badges) adaptado al modo activo. */
export function tintColor(theme: Theme, color: string, lightOpacity = 0.1): string {
  if (theme.palette.mode !== 'dark') return alpha(color, lightOpacity);

  return alpha(readableColor(theme, color), Math.min(Math.round(lightOpacity * 160) / 100, 1));
}

export type SoftChipColors = { color: string; bgcolor: string; borderColor: string };

/**
 * Colores de texto, fondo y borde para un chip o badge suave a partir de un color arbitrario.
 * En modo claro respeta `lightBackground` si se entrega; en modo oscuro calcula un tinte legible.
 */
export function softChipColors(
  theme: Theme,
  color: string,
  lightBackground?: string,
  lightOpacity = 0.1,
): SoftChipColors {
  const ink = readableColor(theme, color);
  const useLightBackground = theme.palette.mode !== 'dark' && lightBackground !== undefined;

  return {
    color: ink,
    bgcolor: useLightBackground ? lightBackground : tintColor(theme, color, lightOpacity),
    borderColor: alpha(ink, 0.25),
  };
}

/**
 * Superficie pastel clara que no debe encandilar en modo oscuro: devuelve `pastel` en claro
 * y un tinte de su `accent` en oscuro.
 */
export function pastelBackground(
  theme: Theme,
  pastel: string,
  accent: string,
  darkOpacity = 0.16,
): string {
  if (theme.palette.mode !== 'dark') return pastel;

  return alpha(readableColor(theme, accent), darkOpacity);
}
