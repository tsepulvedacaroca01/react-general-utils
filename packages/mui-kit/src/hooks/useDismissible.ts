'use client';

import React from 'react';

const EVENT = 'dismissible-change';

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(EVENT, onChange);

  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function readDismissed(storageKey: string): boolean {
  try {
    return window.localStorage.getItem(storageKey) === '1';
  } catch {
    return false;
  }
}

/**
 * Bandera booleana descartable persistida en `localStorage` (`[isDismissed, dismiss, restore]`),
 * sincronizada vía `useSyncExternalStore` sin parpadeo ni errores de hidratación.
 */
const useDismissible = (storageKey: string): [boolean, () => void, () => void] => {
  const isDismissed = React.useSyncExternalStore(
    subscribe,
    () => readDismissed(storageKey),
    () => false,
  );

  const dismiss = React.useCallback(() => {
    try {
      window.localStorage.setItem(storageKey, '1');
    } catch {
      // Ignora errores de almacenamiento bloqueado.
    }
    window.dispatchEvent(new Event(EVENT));
  }, [storageKey]);

  const restore = React.useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignora errores de almacenamiento bloqueado.
    }
    window.dispatchEvent(new Event(EVENT));
  }, [storageKey]);

  return [isDismissed, dismiss, restore];
};

export default useDismissible;
