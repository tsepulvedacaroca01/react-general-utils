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

/**
 * Bandera booleana persistida en `localStorage` (`[isDismissed, dismiss, restore]`) mediante
 * `useSyncExternalStore` para evitar discrepancias de hidratación en SSR.
 */
const useDismissible = (storageKey: string): [boolean, () => void, () => void] => {
  const isDismissed = React.useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(storageKey) === '1',
    () => false,
  );

  function dismiss() {
    window.localStorage.setItem(storageKey, '1');
    window.dispatchEvent(new Event(EVENT));
  }

  function restore() {
    window.localStorage.removeItem(storageKey);
    window.dispatchEvent(new Event(EVENT));
  }

  return [isDismissed, dismiss, restore];
};

export default useDismissible;
