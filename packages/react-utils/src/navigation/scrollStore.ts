import { parseScrollMemory, recallScroll, rememberScroll, SCROLL_STORAGE_KEY } from './scrollMemory';

/** Guarda la posición vertical `y` de `href` en `sessionStorage`. No-op en SSR o sin almacenamiento. */
export function saveScrollPosition(href: string, y: number): void {
  if (typeof window === 'undefined') return;

  try {
    const memory = parseScrollMemory(window.sessionStorage.getItem(SCROLL_STORAGE_KEY));

    window.sessionStorage.setItem(SCROLL_STORAGE_KEY, JSON.stringify(rememberScroll(memory, href, y)));
  } catch {
    // Almacenamiento lleno o deshabilitado: la página abrirá en el inicio.
  }
}

/** Recupera la posición guardada para `href`, o `null` si no hay registro vigente. */
export function readScrollPosition(href: string): number | null {
  if (typeof window === 'undefined') return null;

  try {
    return recallScroll(parseScrollMemory(window.sessionStorage.getItem(SCROLL_STORAGE_KEY)), href);
  } catch {
    return null;
  }
}
