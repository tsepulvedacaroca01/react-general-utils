const MAX_WAIT_MS = 6000;
const SETTLE_MS = 300;
/** Atributo colocado en skeletons/loaders globales mientras la vista aún no termina de cargar. */
export const APP_LOADING_ATTRIBUTE = 'data-app-loading';
const REQUEST_TTL_MS = 5000;
/** Eventos de interacción del usuario que cancelan de inmediato cualquier scroll automático. */
export const USER_INPUT_EVENTS = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;

let requestedAt: number | null = null;

/** Solicita restaurar el scroll de la página destino en la siguiente navegación. */
export function requestScrollRestore(now = Date.now()): void {
  requestedAt = now;
}

/** Indica si existe una solicitud vigente de restauración de scroll y la consume al leerla. */
export function consumeScrollRestoreRequest(now = Date.now()): boolean {
  const wasRequested = requestedAt !== null && now - requestedAt <= REQUEST_TTL_MS;

  requestedAt = null;

  return wasRequested;
}

/** Devuelve `true` si hay un indicador global de carga (`[data-app-loading]`) en el documento. */
export function isAppLoading(): boolean {
  return document.querySelector(`[${APP_LOADING_ATTRIBUTE}]`) !== null;
}

/**
 * Desplaza la ventana hacia `target`, esperando hasta que el documento tenga altura suficiente
 * y `isBusy()` indique que terminó de cargar. Cede de inmediato ante cualquier interacción del
 * usuario y devuelve una función para cancelar.
 */
export function restoreScrollWhenReady(target: number, isBusy: () => boolean = isAppLoading): () => void {
  const startedAt = performance.now();
  let settledSince: number | null = null;
  let frame = 0;
  let isStopped = false;

  function scrollTo(top: number) {
    window.scrollTo({ top, left: 0, behavior: 'instant' as ScrollBehavior });
  }

  function stop() {
    if (isStopped) return;

    isStopped = true;
    cancelAnimationFrame(frame);
    USER_INPUT_EVENTS.forEach((type) => window.removeEventListener(type, stop));
  }

  function tick(now: number) {
    if (isStopped) return;

    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const isThere = maxY + 1 >= target;

    if (isThere && Math.abs(window.scrollY - target) > 2) scrollTo(target);

    if (isThere && !isBusy()) {
      settledSince ??= now;

      if (now - settledSince >= SETTLE_MS) {
        stop();

        return;
      }
    } else {
      settledSince = null;
    }

    if (now - startedAt >= MAX_WAIT_MS) {
      if (!isThere) scrollTo(maxY);

      stop();

      return;
    }

    frame = requestAnimationFrame(tick);
  }

  USER_INPUT_EVENTS.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  frame = requestAnimationFrame(tick);

  return stop;
}
