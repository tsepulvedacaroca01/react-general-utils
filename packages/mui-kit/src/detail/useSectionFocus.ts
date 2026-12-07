'use client';

import {
  animateScrollTo,
  findScrollParent,
  getScrollDuration,
  getScrollTargetTop,
} from '@tsepulvedacaroca01/react-utils/dom/animateScroll';
import React from 'react';

import useReducedMotionSafe from '../animation/useReducedMotionSafe';

const SETTLE_DELAY_MS = 350;
/** Duración del resaltado visual en la sección destino (ms). */
export const SECTION_HIGHLIGHT_MS = 2400;
const SCROLL_OFFSET_PX = 16;

/**
 * Desplaza suavemente un contenedor con scroll hacia una sección, mueve el foco accesible
 * sin saltos bruscos y activa un resaltado temporal para guiar la vista del usuario.
 */
export default function useSectionFocus<T extends HTMLElement>(active: boolean) {
  const [element, setElement] = React.useState<T | null>(null);
  const reducedMotion = useReducedMotionSafe();
  const [highlighted, setHighlighted] = React.useState(false);

  React.useEffect(() => {
    if (!active || !element) return undefined;

    const timers: number[] = [];
    let stopScroll: () => void = () => undefined;

    const later = (callback: () => void, delay: number) => {
      timers.push(window.setTimeout(callback, delay));
    };

    later(
      () => {
        const container = findScrollParent(element);
        let scrollMs = 0;

        if (container) {
          const top = getScrollTargetTop({
            containerTop: container.getBoundingClientRect().top,
            targetTop: element.getBoundingClientRect().top,
            scrollTop: container.scrollTop,
            offset: SCROLL_OFFSET_PX,
            maxScrollTop: container.scrollHeight - container.clientHeight,
          });

          scrollMs = getScrollDuration(top - container.scrollTop, reducedMotion);
          stopScroll = animateScrollTo(container, top, scrollMs);
        }

        element.focus({ preventScroll: true });

        later(() => {
          setHighlighted(true);
          later(() => setHighlighted(false), SECTION_HIGHLIGHT_MS);
        }, scrollMs);
      },
      reducedMotion ? 0 : SETTLE_DELAY_MS,
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      stopScroll();
    };
  }, [active, element, reducedMotion]);

  return { attach: setElement, highlighted };
}
