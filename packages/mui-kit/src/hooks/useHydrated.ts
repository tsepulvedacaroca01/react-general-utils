'use client';

import React from 'react';

function subscribe() {
  return () => {};
}

/**
 * Devuelve `false` en servidor y durante la hidratación, y `true` una vez montado en el navegador.
 * Evita desajustes de hidratación en componentes que dependen de estado exclusivo de cliente.
 */
const useHydrated = (): boolean => React.useSyncExternalStore(subscribe, () => true, () => false);

export default useHydrated;
