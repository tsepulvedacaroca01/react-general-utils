'use client';

import React from 'react';

/** Tiempo mínimo (ms) antes de mostrar un indicador de carga para evitar parpadeos breves. */
export const DELAYED_FLAG_MS = 250;

/**
 * Devuelve `true` solo después de que `flag` permanezca activo durante `delayMs` sin interrupciones,
 * y vuelve a `false` de inmediato al apagarse `flag`.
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
