/**
 * Adapta opciones de gráficos (p. ej. Highcharts) pensadas para tarjetas claras al modo oscuro:
 * - convierte `borderColor`/`lineColor` blancos al color de la superficie oscura;
 * - eleva el contraste de colores de series que caen bajo 3:1 (WCAG mínimo gráfico) sobre la superficie,
 *   sin tocar colores de texto dentro de `style`.
 */
import { ensureContrast } from '../mui/readableColor';

/** Contraste mínimo WCAG para objetos gráficos. */
export const GRAPHIC_CONTRAST = 3;

const WHITE = new Set(['#fff', '#ffffff', 'white']);
const SURFACE_KEYS = new Set(['borderColor', 'lineColor']);
const SERIES_COLOR_KEYS = new Set(['color', 'fillColor', 'negativeColor', 'minColor', 'maxColor']);

export type ChartSurface = { mode: 'light' | 'dark'; paper: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype;
}

function adapt(value: unknown, key: string | null, surface: ChartSurface, inStyle: boolean): unknown {
  if (typeof value === 'string') {
    if (key && SURFACE_KEYS.has(key) && WHITE.has(value.toLowerCase())) return surface.paper;

    if (key && !inStyle && SERIES_COLOR_KEYS.has(key)) return ensureContrast(value, surface.paper, GRAPHIC_CONTRAST);

    return value;
  }

  if (Array.isArray(value)) {
    if (key === 'colors') {
      return value.map((item) => (typeof item === 'string' ? ensureContrast(item, surface.paper, GRAPHIC_CONTRAST) : item));
    }

    if (value.every((item) => typeof item !== 'object' || item === null)) return value;

    return value.map((item) => adapt(item, null, surface, inStyle));
  }

  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};

    for (const [childKey, child] of Object.entries(value)) {
      out[childKey] = adapt(child, childKey, surface, inStyle || childKey === 'style');
    }

    return out;
  }

  return value;
}

export function adaptChartOptionsToMode<T>(options: T, surface: ChartSurface): T {
  if (surface.mode !== 'dark') return options;

  return adapt(options, null, surface, false) as T;
}
