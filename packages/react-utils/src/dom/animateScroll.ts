/**
 * Eased programmatic scrolling inside a scrollable element with predictable duration
 * and instant cancellation when the user manually scrolls.
 */

const MIN_DURATION_MS = 900;
const MAX_DURATION_MS = 1600;
const MS_PER_PIXEL = 1.5;

/** Cubic ease in-out clamped to `0..1`. */
export function easeInOutCubic(progress: number): number {
  const t = Math.min(Math.max(progress, 0), 1);

  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/**
 * Duration in milliseconds for scrolling `distance` pixels, clamped to `[900, 1600]`.
 * Returns `0` when reduced motion is preferred or the distance is under 1px.
 */
export function getScrollDuration(distance: number, reducedMotion: boolean): number {
  const pixels = Math.abs(distance);

  if (reducedMotion || pixels < 1) return 0;

  return Math.round(Math.min(MAX_DURATION_MS, Math.max(MIN_DURATION_MS, pixels * MS_PER_PIXEL)));
}

export type ScrollTargetInput = {
  containerTop: number;
  targetTop: number;
  scrollTop: number;
  offset: number;
  maxScrollTop: number;
};

/** Computes the clamped `scrollTop` that places the target `offset` px below the container top. */
export function getScrollTargetTop({ containerTop, targetTop, scrollTop, offset, maxScrollTop }: ScrollTargetInput): number {
  const wanted = scrollTop + (targetTop - containerTop) - offset;

  return Math.min(Math.max(Math.round(wanted), 0), Math.max(maxScrollTop, 0));
}

/** Closest scrollable ancestor element, or `null` if none scrolls. */
export function findScrollParent(element: HTMLElement): HTMLElement | null {
  let parent = element.parentElement;

  while (parent) {
    const { overflowY } = window.getComputedStyle(parent);

    if ((overflowY === 'auto' || overflowY === 'scroll') && parent.scrollHeight > parent.clientHeight) return parent;

    parent = parent.parentElement;
  }

  return null;
}

const TAKE_OVER_EVENTS = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;

/**
 * Animates `container.scrollTop` to `top` over `durationMs` (`0` jumps immediately).
 * Cancels immediately on manual user interaction; returns a cleanup function.
 */
export function animateScrollTo(container: HTMLElement, top: number, durationMs: number): () => void {
  if (durationMs <= 0) {
    container.scrollTop = top;

    return () => undefined;
  }

  const from = container.scrollTop;
  const distance = top - from;
  let frame = 0;
  let startedAt: number | null = null;

  const stop = () => {
    cancelAnimationFrame(frame);
    TAKE_OVER_EVENTS.forEach((event) => container.removeEventListener(event, stop));
  };

  const step = (now: number) => {
    startedAt ??= now;
    const progress = (now - startedAt) / durationMs;

    container.scrollTop = from + distance * easeInOutCubic(progress);

    if (progress < 1) frame = requestAnimationFrame(step);
    else stop();
  };

  TAKE_OVER_EVENTS.forEach((event) => container.addEventListener(event, stop, { passive: true }));
  frame = requestAnimationFrame(step);

  return stop;
}
