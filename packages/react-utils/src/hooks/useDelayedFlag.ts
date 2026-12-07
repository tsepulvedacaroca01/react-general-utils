'use client';

import React from 'react';

/** Espera mínima (ms) antes de mostrar un estado de carga para evitar parpadeos en respuestas rápidas. */
export const DELAYED_FLAG_MS = 250;

/**
 * Devuelve `true` solo cuando `flag` se mantuvo en `true` durante `delayMs` continuos, y vuelve
 * a `false` de inmediato al bajar `flag`. Evita skeletons fugaces en peticiones veloces.
 */
export default function useDelayedFlag(flag: boolean, delayMs: number = DELAYED_FLAG_MS): boolean {
  const [elapsed, setElapsed] = React.useState(false);

  React.useEffect(() => {
    const timer = flag ? setTimeout(() => setElapsed(true), delayMs) : null;

    return () => {
      if (timer) clearTimeout(timer);
      setElapsed(false);
    };
  }, [flag, delayMs]);

  return flag && elapsed;
}
