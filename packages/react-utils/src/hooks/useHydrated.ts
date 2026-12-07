'use client';

import React from 'react';

function subscribe() {
  return () => {};
}

/**
 * Devuelve `false` en SSR y durante la hidratación inicial, y `true` una vez montado en cliente.
 * Permite diferir componentes que dependen de estado exclusivo del navegador (`localStorage`).
 */
const useHydrated = (): boolean => React.useSyncExternalStore(subscribe, () => true, () => false);

export default useHydrated;
