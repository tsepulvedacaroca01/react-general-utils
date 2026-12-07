'use client';

import React from 'react';

export type InViewState = {
  /** El elemento está visible en el viewport en este momento. */
  inView: boolean;
  /** El elemento ya entró al viewport al menos una vez (no vuelve a `false`). */
  seen: boolean;
};

const INITIAL: InViewState = { inView: false, seen: false };

/**
 * Observa visibilidad de un elemento mediante `IntersectionObserver` sin listeners de scroll.
 * En navegadores sin `IntersectionObserver` devuelve `{ inView: true, seen: true }` como fallback.
 */
export default function useInView<T extends Element = HTMLElement>(
  rootMargin = '0px',
  threshold = 0,
): { ref: React.RefObject<T | null>; inView: boolean; seen: boolean } {
  const ref = React.useRef<T>(null);
  const [state, setState] = React.useState<InViewState>(() =>
    typeof window !== 'undefined' && !('IntersectionObserver' in window) ? { inView: true, seen: true } : INITIAL,
  );

  React.useEffect(() => {
    const node = ref.current;

    if (!node || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;

        setState((previous) =>
          previous.inView === entry.isIntersecting && (previous.seen || !entry.isIntersecting)
            ? previous
            : { inView: entry.isIntersecting, seen: previous.seen || entry.isIntersecting },
        );
      },
      { rootMargin, threshold },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [rootMargin, threshold]);

  return { ref, ...state };
}
