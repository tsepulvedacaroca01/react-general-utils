/**
 * Transición suave (cross-fade) entre modo claro y oscuro mediante la View Transitions API.
 * Sin soporte del navegador, con `prefers-reduced-motion: reduce`, en pestañas ocultas o en
 * páginas con modo forzado, el cambio ocurre de inmediato.
 */
import type { ColorMode } from './colorMode';

export const COLOR_MODE_TRANSITION_MS = 250;

export const COLOR_MODE_TRANSITION_EASING = 'ease';

export const COLOR_MODE_TRANSITION_ATTRIBUTE = 'data-color-mode-transition';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

type MatchMediaWindow = { matchMedia?: (query: string) => { matches: boolean } };

/** Devuelve `true` cuando el sistema solicita movimiento reducido. */
export function prefersReducedMotion(win: MatchMediaWindow | undefined): boolean {
  if (typeof win?.matchMedia !== 'function') return false;

  return win.matchMedia(REDUCED_MOTION_QUERY).matches;
}

export type ShouldAnimateColorModeInput = {
  from: ColorMode;
  to: ColorMode;
  supported: boolean;
  reducedMotion: boolean;
  suppressed: boolean;
  hidden: boolean;
};

/** Decide si el cambio de modo debe animarse o aplicarse de inmediato. */
export function shouldAnimateColorModeChange({
  from,
  to,
  supported,
  reducedMotion,
  suppressed,
  hidden,
}: ShouldAnimateColorModeInput): boolean {
  return supported && !reducedMotion && !suppressed && !hidden && from !== to;
}

/** CSS global para el cross-fade de `::view-transition-*` respetando `prefers-reduced-motion`. */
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
