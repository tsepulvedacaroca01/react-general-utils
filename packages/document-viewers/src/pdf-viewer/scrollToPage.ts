const DURATION_MS = 480;
const MAX_ANIMATED_SCREENS = 2;
const FLASH_MS = 1100;
const TOP_MARGIN = 8;

const cancelers = new WeakMap<HTMLElement, () => void>();

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function topFor(container: HTMLElement, node: HTMLElement): number {
  return (
    container.scrollTop +
    node.getBoundingClientRect().top -
    container.getBoundingClientRect().top -
    TOP_MARGIN
  );
}

function flash(node: HTMLElement): void {
  if (prefersReducedMotion()) return;

  node.firstElementChild?.animate(
    [
      { outline: '0px solid rgba(29, 78, 216, 0)' },
      { outline: '4px solid rgba(29, 78, 216, 0.55)', offset: 0.25 },
      { outline: '4px solid rgba(29, 78, 216, 0)' },
    ],
    { duration: FLASH_MS, easing: 'ease-out' },
  );
}

/** Desplaza suavemente el área scrollable del visor PDF hasta la página solicitada. */
export default function scrollToPage(
  container: HTMLElement,
  page: number,
): Promise<HTMLElement | null> {
  const node = container.querySelector<HTMLElement>(`[data-lazy-page="${page}"]`);
  if (!node) return Promise.resolve(null);

  cancelers.get(container)?.();

  if (prefersReducedMotion()) {
    container.scrollTop = topFor(container, node);

    return Promise.resolve(node);
  }

  const maxTravel = container.clientHeight * MAX_ANIMATED_SCREENS;
  const distance = topFor(container, node) - container.scrollTop;

  if (Math.abs(distance) > maxTravel) {
    container.scrollTop = topFor(container, node) - Math.sign(distance) * maxTravel;
  }

  return new Promise((resolve) => {
    const start = container.scrollTop;
    const startedAt = performance.now();
    let frame = 0;

    const finish = (arrived: boolean) => {
      cancelAnimationFrame(frame);
      container.removeEventListener('wheel', cancel);
      container.removeEventListener('touchstart', cancel);
      container.removeEventListener('pointerdown', cancel);
      cancelers.delete(container);

      if (arrived) {
        container.scrollTop = topFor(container, node);
        flash(node);
      }
      resolve(node);
    };

    function cancel() {
      finish(false);
    }

    const step = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / DURATION_MS);

      container.scrollTop = start + (topFor(container, node) - start) * easeInOutCubic(progress);

      if (progress < 1) {
        frame = requestAnimationFrame(step);
      } else {
        finish(true);
      }
    };

    container.addEventListener('wheel', cancel, { passive: true, once: true });
    container.addEventListener('touchstart', cancel, { passive: true, once: true });
    container.addEventListener('pointerdown', cancel, { passive: true, once: true });
    cancelers.set(container, cancel);
    frame = requestAnimationFrame(step);
  });
}
