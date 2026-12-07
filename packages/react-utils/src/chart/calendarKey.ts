import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

/**
 * Convierte una clave calendario (`YYYY-MM-01` o `YYYY-MM-DD`) en la coordenada `x` de un eje
 * `datetime` en Highcharts: medianoche **UTC** de ese día, evitando desfases de mes/día entre
 * husos horarios negativos y horario de verano (DST).
 */
export function calendarKeyToChartX(key: string): number {
  const [year, month, day] = key.slice(0, 10).split('-').map(Number);

  if (!year || !month) return Date.parse(key);

  return Date.UTC(year, month - 1, day || 1);
}

/** Convierte una coordenada `x` UTC de gráfico en un `Dayjs` local del mismo día calendario. */
export function chartXToDay(x: number): Dayjs {
  const date = new Date(x);

  return dayjs(new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** Convierte una clave calendario en un `Dayjs` local preservando año, mes y día exactos. */
export function calendarKeyToDay(key: string): Dayjs {
  return chartXToDay(calendarKeyToChartX(key));
}

/** Formatea una clave calendario para tablas o etiquetas garantizando consistencia con el gráfico. */
export function formatCalendarKey(key: string, format: string): string {
  return calendarKeyToDay(key).format(format);
}
