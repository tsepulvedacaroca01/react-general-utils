'use client';

import useHydrated from '@tsepulvedacaroca01/react-utils/hooks/useHydrated';
import { useReducedMotion } from 'framer-motion';

/**
 * Devuelve `true` en el servidor y durante la hidratación inicial del cliente (asegurando
 * coincidencia entre SSR y primer pintado sin contenido con `opacity: 0`), o cuando el
 * usuario prefiere movimiento reducido.
 */
export default function useReducedMotionSafe(): boolean {
  const hydrated = useHydrated();
  const prefersReduced = useReducedMotion();

  return !hydrated || prefersReduced !== false;
}
