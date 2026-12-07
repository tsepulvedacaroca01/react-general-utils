'use client';

import React from 'react';

const EVENT = 'persisted-preference-change';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(EVENT, onChange);

  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function readRaw(storageKey: string): string | null {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

/**
 * Preferencia persistida en `localStorage` compatible con SSR (`useSyncExternalStore`).
 * `parse` convierte la cadena guardada a `T` o devuelve `null` si el valor no es válido.
 */
export default function usePersistedPreference<T extends string | number | boolean>(
  storageKey: string,
  fallback: T,
  parse: (raw: string) => T | null,
  serialize: (value: T) => string = String,
): [T, (value: T) => void] {
  const raw = React.useSyncExternalStore(
    subscribe,
    () => readRaw(storageKey),
    () => null,
  );

  const parsed = raw === null ? null : parse(raw);
  const value = parsed === null ? fallback : parsed;

  const setValue = React.useCallback(
    (next: T) => {
      try {
        window.localStorage.setItem(storageKey, serialize(next));
      } catch {
        // Si localStorage no está disponible, se omite la persistencia.
      }
      window.dispatchEvent(new Event(EVENT));
    },
    [storageKey, serialize],
  );

  return [value, setValue];
}
