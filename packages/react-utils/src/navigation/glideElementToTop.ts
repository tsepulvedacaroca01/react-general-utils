import { isAppLoading, USER_INPUT_EVENTS } from './restoreScroll';

const MAX_FOLLOW_MS = 4000;
const SETTLE_MS = 250;
const TAU_MS = 110;
const ARRIVED_PX = 1.5;

export type GlideOptions = {
  /** Distancia desde el borde superior de la ventana donde debe descansar el elemento. */
  offset: number;
  /** Indica si aún hay contenido cargando que pueda mover el layout. */
  isBusy?: () => boolean;
};

/**
 * Desliza suavemente la ventana para situar `element` a `offset` px del borde superior,
 * recalculando la distancia en cada frame para seguir al elemento si el layout crece
 * mientras carga. Cede ante cualquier interacción del usuario y devuelve una función de cancelación.
 */
export function glideElementToTop(
  element: HTMLElement,
  { offset, isBusy = isAppLoading }: GlideOptions,
): () => void {
  const startedAt = performance.now();
  let lastFrameAt = startedAt;
  let settledSince: number | null = null;
  let frame = 0;
  let isStopped = false;

  function stop() {
    if (isStopped) return;

    isStopped = true;
    cancelAnimationFrame(frame);
    USER_INPUT_EVENTS.forEach((type) => window.removeEventListener(type, stop));
  }

  function tick(now: number) {
    if (isStopped) return;

    const distance = element.getBoundingClientRect().top - offset;
    const isThere = Math.abs(distance) < ARRIVED_PX;

    if (!isThere) {
      const before = window.scrollY;
      const ease = 1 - Math.exp(-(now - lastFrameAt) / TAU_MS);
      const step = Math.abs(distance * ease) < 1 ? Math.sign(distance) : distance * ease;

      window.scrollBy({ top: step, left: 0, behavior: 'instant' as ScrollBehavior });

      if (Math.abs(window.scrollY - before) < 0.5) settledSince ??= now;
      else settledSince = null;
    } else {
      settledSince ??= now;
    }

    lastFrameAt = now;

    if (settledSince !== null && now - settledSince >= SETTLE_MS && !isBusy()) {
      stop();

      return;
    }

    if (now - startedAt >= MAX_FOLLOW_MS) {
      stop();

      return;
    }

    frame = requestAnimationFrame(tick);
  }

  USER_INPUT_EVENTS.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  frame = requestAnimationFrame(tick);

  return stop;
}
