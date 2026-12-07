/**
 * Utilidades de contraste WCAG AA para colores dinámicos fuera de los tokens del tema
 * (categorías, etiquetas elegidas por el usuario, acentos fijos). En modo claro se devuelven
 * sin modificar; en modo oscuro se mezclan hacia blanco lo mínimo necesario para ser legibles
 * sobre `background.paper`.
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

/** Mezcla `color` hacia `target` (`amount`: 0 -> color original, 1 -> destino). Solo hexadecimal. */
export function mixHex(color: string, target: string, amount: number): string {
  const from = parseHex(color);
  const to = parseHex(target);

  if (!from || !to) return color;

  return toHex(from.map((value, i) => value + (to[i] - value) * amount));
}

/**
 * Devuelve la versión más cercana de `color` (mezclada hacia blanco o negro según pida el fondo)
 * que alcance al menos `minRatio` de contraste sobre `background`. Si no es hex, lo devuelve tal cual.
 */
export function ensureContrast(
  color: string,
  background: string,
  minRatio = TEXT_CONTRAST,
): string {
  if (!parseHex(color) || !parseHex(background)) return color;

  if (getContrastRatio(color, background) >= minRatio) return color;

  const towards =
    getContrastRatio('#ffffff', background) >= getContrastRatio('#000000', background)
      ? '#ffffff'
      : '#000000';

  for (let step = 1; step <= 20; step += 1) {
    const candidate = mixHex(color, towards, step / 20);

    if (getContrastRatio(candidate, background) >= minRatio) return candidate;
  }

  return towards;
}

/** Color legible para texto, íconos y bordes sobre `background.paper` (intacto en modo claro). */
export function readableColor(theme: Theme, color: string): string {
  if (theme.palette.mode !== 'dark') return color;

  return ensureContrast(color, theme.palette.background.paper);
}

/** Fondo suave teñido de `color` (chip o badge), ajustado automáticamente en modo oscuro. */
export function tintColor(theme: Theme, color: string, lightOpacity = 0.1): string {
  if (theme.palette.mode !== 'dark') return alpha(color, lightOpacity);

  return alpha(readableColor(theme, color), Math.min(Math.round(lightOpacity * 160) / 100, 1));
}

export type SoftChipColors = { color: string; bgcolor: string; borderColor: string };

/**
 * Colores de texto, fondo y borde para un chip suave en un `color` arbitrario.
 * `lightBackground` conserva el fondo pastel en modo claro; en modo oscuro se calcula un tinte legible.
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

/** Superficie pastel en modo claro convertida en un tinte discreto de su acento en modo oscuro. */
export function pastelBackground(
  theme: Theme,
  pastel: string,
  accent: string,
  darkOpacity = 0.16,
): string {
  if (theme.palette.mode !== 'dark') return pastel;

  return alpha(readableColor(theme, accent), darkOpacity);
}
