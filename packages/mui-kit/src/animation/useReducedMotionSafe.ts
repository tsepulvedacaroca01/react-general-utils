'use client';

import { useReducedMotion } from 'framer-motion';

/**
 * Devuelve `true` cuando el usuario prefiere movimiento reducido o mientras se desconoce (SSR),
 * evitando renderizar contenido invisible (`opacity: 0`) en el servidor.
 */
export default function useReducedMotionSafe(): boolean {
  return useReducedMotion() !== false;
}
