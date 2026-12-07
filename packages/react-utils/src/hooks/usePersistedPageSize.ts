'use client';

import React from 'react';

const EVENT = 'persisted-page-size-change';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(EVENT, onChange);

  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function readPageSize(storageKey: string, fallback: number, allowed: number[]): number {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw === null ? NaN : Number(raw);

    return Number.isInteger(parsed) && allowed.includes(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Persiste en `localStorage` la cantidad de filas por página elegida por el usuario, validada
 * contra `allowed` y sincronizada con `useSyncExternalStore` (sin mismatch en SSR).
 */
const usePersistedPageSize = (
  storageKey: string,
  fallback: number,
  allowed: number[],
): { pageSize: number; savePageSize: (size: number) => void } => {
  const pageSize = React.useSyncExternalStore(
    subscribe,
    () => readPageSize(storageKey, fallback, allowed),
    () => fallback,
  );

  function savePageSize(size: number) {
    if (!allowed.includes(size)) return;

    try {
      window.localStorage.setItem(storageKey, String(size));
    } catch {
      // Sin persistencia si el almacenamiento está bloqueado.
    }
    window.dispatchEvent(new Event(EVENT));
  }

  return { pageSize, savePageSize };
};

export default usePersistedPageSize;
