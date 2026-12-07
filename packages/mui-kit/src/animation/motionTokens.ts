/**
 * Vocabulario de movimiento reutilizable: transiciones breves limitadas a `transform` y `opacity`.
 */

/** Segundos. Apariciones pequeñas (una nota, una alerta, una cifra). */
export const MOTION_DURATION_FAST = 0.15;
/** Segundos. Entrada de un bloque (tarjeta, estado vacío, paso de asistente). */
export const MOTION_DURATION_BASE = 0.22;

/** Píxeles que sube un bloque al entrar. */
export const MOTION_OFFSET_Y = 8;
/** Píxeles que se desplaza horizontalmente un paso de asistente. */
export const MOTION_OFFSET_X = 20;

/** Segundos entre dos elementos consecutivos de una lista escalonada. */
export const MOTION_STAGGER_STEP = 0.045;
/** Tope total (segundos) para iniciar el último elemento de una lista escalonada. */
export const MOTION_STAGGER_MAX_TOTAL = 0.24;

export const MOTION_EASE = 'easeOut' as const;

/** Entradas a escala de página (`ScrollReveal`, `getLoadEntranceSx`). */
export const MOTION_DURATION_ENTRANCE_MS = 560;
export const MOTION_OFFSET_ENTRANCE = 20;
/** Equivalente CSS de `easeOut` para entradas basadas en `@keyframes`. */
export const MOTION_EASE_CSS = 'cubic-bezier(0.22, 0.61, 0.36, 1)';

/** Calcula el intervalo entre hijos para respetar `MOTION_STAGGER_MAX_TOTAL`. */
export function computeStaggerStep(count: number): number {
  return Math.min(MOTION_STAGGER_STEP, MOTION_STAGGER_MAX_TOTAL / Math.max(count, 1));
}
