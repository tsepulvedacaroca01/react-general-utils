'use client';

import type { Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import React from 'react';

function subscribeNoop() {
  return () => {};
}

/** Devuelve `true` solo una vez hidratado en el cliente (evita montar visores DOM en SSR). */
export function useClientMounted(): boolean {
  return React.useSyncExternalStore(subscribeNoop, () => true, () => false);
}

const PREF_EVENT = 'viewer-preference-change';

function subscribePref(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(PREF_EVENT, onChange);

  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(PREF_EVENT, onChange);
  };
}

function readPref(storageKey: string): string | null {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

/** Persiste una preferencia numérica o de texto (p. ej. zoom del visor) en `localStorage`. */
export function usePersistedViewerPreference<T extends string | number>(
  storageKey: string,
  fallback: T,
  parse: (raw: string) => T | null,
): [T, (value: T) => void] {
  const raw = React.useSyncExternalStore(
    subscribePref,
    () => readPref(storageKey),
    () => null,
  );

  const parsed = raw === null ? null : parse(raw);
  const value = parsed === null ? fallback : parsed;

  const setValue = React.useCallback(
    (next: T) => {
      try {
        window.localStorage.setItem(storageKey, String(next));
      } catch {
        // Ignora almacenamiento bloqueado.
      }
      window.dispatchEvent(new Event(PREF_EVENT));
    },
    [storageKey],
  );

  return [value, setValue];
}

/** Calcula un tinte translúcido adaptable al modo claro/oscuro para resaltados de búsqueda. */
export function highlightTintColor(theme: Theme, color: string, lightOpacity: number): string {
  const opacity =
    theme.palette.mode === 'dark' ? Math.min(Math.round(lightOpacity * 130) / 100, 0.85) : lightOpacity;

  return alpha(color, opacity);
}
