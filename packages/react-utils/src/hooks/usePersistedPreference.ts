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
 * Persiste una preferencia primitiva por navegador en `localStorage` mediante
 * `useSyncExternalStore`, garantizando coincidencia entre SSR y el primer render cliente.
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

  function setValue(next: T) {
    try {
      window.localStorage.setItem(storageKey, serialize(next));
    } catch {
      // Almacenamiento bloqueado o en modo privado.
    }
    window.dispatchEvent(new Event(EVENT));
  }

  return [value, setValue];
}
