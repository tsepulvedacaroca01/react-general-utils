'use client';

import React from 'react';

import type { NavigationState } from '../navigation/navigationStack';
import { EMPTY_NAVIGATION_STATE, parseNavigationState } from '../navigation/navigationStack';
import { readRawNavigationState, subscribeNavigationState } from '../navigation/navigationStore';

/**
 * Suscribe el componente a la pila de navegación de la pestaña actual (`navigationStack`).
 * En SSR y el primer render en cliente devuelve estado vacío para evitar mismatch de hidratación.
 */
export default function useNavigationState(): NavigationState {
  const raw = React.useSyncExternalStore(subscribeNavigationState, readRawNavigationState, () => null);

  return React.useMemo(() => (raw ? parseNavigationState(raw) : EMPTY_NAVIGATION_STATE), [raw]);
}
