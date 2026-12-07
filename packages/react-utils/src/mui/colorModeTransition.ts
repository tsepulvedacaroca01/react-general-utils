/**
 * Decisión y CSS de transición suave (cross-fade) al alternar entre modo claro y oscuro
 * mediante la View Transitions API, respetando `prefers-reduced-motion`.
 */
import type { ColorMode } from './colorMode';

/** Duración del fundido en milisegundos. */
export const COLOR_MODE_TRANSITION_MS = 250;

export const COLOR_MODE_TRANSITION_EASING = 'ease';

/**
 * Atributo temporal en `<html>` mientras dura el fundido, con el modo destino como valor.
 */
export const COLOR_MODE_TRANSITION_ATTRIBUTE = 'data-color-mode-transition';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

type MatchMediaWindow = { matchMedia?: (query: string) => { matches: boolean } };

/** Devuelve `true` si el usuario solicitó reducir movimiento en el sistema operativo. */
export function prefersReducedMotion(win: MatchMediaWindow | undefined): boolean {
  if (typeof win?.matchMedia !== 'function') return false;

  return win.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export type ShouldAnimateInput = {
  /** Modo pintado actualmente. */
  from: ColorMode;
  /** Modo destino. */
  to: ColorMode;
  /** Si existe `document.startViewTransition`. */
  supported: boolean;
  reducedMotion: boolean;
  /** Página forzada a un único modo: no hay cambio visual que animar. */
  suppressed: boolean;
  /** Pestaña oculta: no hay usuario mirando la transición. */
  hidden: boolean;
};

/** Decide si el cambio de modo debe usar fundido suave o aplicarse de inmediato. */
export function shouldAnimateColorModeChange({
  from,
  to,
  supported,
  reducedMotion,
  suppressed,
  hidden,
}: ShouldAnimateInput): boolean {
  return supported && !reducedMotion && !suppressed && !hidden && from !== to;
}

/** CSS global de duración y curva para los pseudoelementos `::view-transition-*`. */
export function getColorModeTransitionCss(): string {
  const selectors = [
    'html::view-transition-group(root)',
    'html::view-transition-old(root)',
    'html::view-transition-new(root)',
  ].join(', ');

  return [
    `${selectors} { animation-duration: ${COLOR_MODE_TRANSITION_MS}ms; animation-timing-function: ${COLOR_MODE_TRANSITION_EASING}; }`,
    `@media (prefers-reduced-motion: reduce) { ${selectors} { animation: none; } }`,
  ].join('\n');
}
