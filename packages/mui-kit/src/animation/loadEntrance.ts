import { keyframes } from '@mui/material/styles';

import {
  MOTION_DURATION_ENTRANCE_MS,
  MOTION_EASE_CSS,
  MOTION_OFFSET_ENTRANCE,
} from './motionTokens';

const rise = keyframes`
  from {
    opacity: 0;
    transform: translateY(${MOTION_OFFSET_ENTRANCE}px);
  }
  to {
    opacity: 1;
    transform: none;
  }
`;

const riseOnly = keyframes`
  from {
    transform: translateY(${MOTION_OFFSET_ENTRANCE}px);
  }
  to {
    transform: none;
  }
`;

/**
 * Devuelve un objeto `sx` para animar la entrada al cargar la página usando CSS puro.
 * Con `{ fade: false }` evita afectar el LCP en titulares principales (`h1`).
 */
export function getLoadEntranceSx(delayMs = 0, { fade = true }: { fade?: boolean } = {}) {
  return {
    animation: `${fade ? rise : riseOnly} ${MOTION_DURATION_ENTRANCE_MS}ms ${MOTION_EASE_CSS} ${delayMs}ms backwards`,
    '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
  } as const;
}
