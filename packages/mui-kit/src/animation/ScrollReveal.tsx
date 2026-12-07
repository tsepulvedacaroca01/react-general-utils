'use client';

import type { BoxProps } from '@mui/material/Box';
import Box from '@mui/material/Box';
import React from 'react';

import {
  MOTION_DURATION_ENTRANCE_MS,
  MOTION_EASE_CSS,
  MOTION_OFFSET_ENTRANCE,
} from './motionTokens';

const REVEAL_ATTRIBUTE = 'reveal';
const FOLD_RATIO = 0.94;
const REVEAL_ROOT_MARGIN = '0px 0px -6% 0px';

type RevealCallback = () => void;

const callbacks = new Map<Element, RevealCallback>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const reveal = callbacks.get(entry.target);

          callbacks.delete(entry.target);
          sharedObserver?.unobserve(entry.target);
          reveal?.();
        });
      },
      { rootMargin: REVEAL_ROOT_MARGIN },
    );
  }

  return sharedObserver;
}

function hideUntilSeen(node: HTMLElement): () => void {
  const skip =
    typeof IntersectionObserver === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    node.getBoundingClientRect().top < window.innerHeight * FOLD_RATIO;

  if (skip) return () => undefined;

  node.dataset[REVEAL_ATTRIBUTE] = 'hidden';
  callbacks.set(node, () => {
    node.dataset[REVEAL_ATTRIBUTE] = 'shown';
  });
  getSharedObserver().observe(node);

  return () => {
    callbacks.delete(node);
    sharedObserver?.unobserve(node);
    delete node.dataset[REVEAL_ATTRIBUTE];
  };
}

export type ScrollRevealProps = BoxProps & {
  /** Milisegundos de retraso una vez que entra al viewport. */
  delay?: number;
  /** Píxeles de desplazamiento vertical inicial. */
  offset?: number;
};

/**
 * Mejora progresiva de entrada al hacer scroll para contenido renderizado en servidor:
 * oculta únicamente los bloques bajo el pliegue tras la hidratación y los revela con un
 * único `IntersectionObserver` compartido.
 */
function ScrollReveal({
  delay = 0,
  offset = MOTION_OFFSET_ENTRANCE,
  sx,
  children,
  ...props
}: ScrollRevealProps) {
  const ref = React.useRef<HTMLElement>(null);

  React.useEffect(() => (ref.current ? hideUntilSeen(ref.current) : undefined), []);

  const transition = `opacity ${MOTION_DURATION_ENTRANCE_MS}ms ${MOTION_EASE_CSS} ${delay}ms, transform ${MOTION_DURATION_ENTRANCE_MS}ms ${MOTION_EASE_CSS} ${delay}ms`;

  return (
    <Box
      ref={ref}
      sx={[
        {
          '&[data-reveal="hidden"]': { opacity: 0, transform: `translateY(${offset}px)` },
          '&[data-reveal="shown"]': { opacity: 1, transform: 'none', transition },
          '@media (prefers-reduced-motion: reduce), print': {
            '&[data-reveal]': { opacity: 1, transform: 'none', transition: 'none' },
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...props}
    >
      {children}
    </Box>
  );
}

export default ScrollReveal;
