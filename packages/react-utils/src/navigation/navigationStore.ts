import type { NavigationState } from './navigationStack';
import { NAVIGATION_STORAGE_KEY, parseNavigationState } from './navigationStack';

const CHANGE_EVENT = 'navigation-origin-change';

/** Valor crudo almacenado en `sessionStorage` (snapshot estable para `useSyncExternalStore`). */
export function readRawNavigationState(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    return window.sessionStorage.getItem(NAVIGATION_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function subscribeNavigationState(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);

  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

/** Aplica `update` sobre el estado almacenado. No-op en SSR o cuando `sessionStorage` está bloqueado. */
export function updateNavigationState(update: (state: NavigationState) => NavigationState): void {
  if (typeof window === 'undefined') return;

  try {
    const current = parseNavigationState(window.sessionStorage.getItem(NAVIGATION_STORAGE_KEY));
    const next = update(current);

    if (next === current) return;

    const serialized = JSON.stringify(next);
    if (serialized === window.sessionStorage.getItem(NAVIGATION_STORAGE_KEY)) return;

    window.sessionStorage.setItem(NAVIGATION_STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Almacenamiento lleno o deshabilitado: el contexto de navegación es opcional.
  }
}

/** Limpia la pila de navegación de la pestaña actual. */
export function clearNavigationState(): void {
  if (typeof window === 'undefined') return;

  try {
    window.sessionStorage.removeItem(NAVIGATION_STORAGE_KEY);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Sin acción si `sessionStorage` no está disponible.
  }
}
