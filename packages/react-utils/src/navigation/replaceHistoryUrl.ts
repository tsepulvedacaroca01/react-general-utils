/**
 * Reemplaza la URL de la entrada ACTUAL del historial (sin navegar ni agregar nueva entrada)
 * tanto en la barra de direcciones como en el estado interno que mantiene el router (`url`/`as`).
 * Útil para limpiar tokens de un solo uso del query o fragmento justo después de leerlos.
 */
export function replaceHistoryUrl(path: string, win: Pick<Window, 'history'> = window): void {
  const { state } = win.history;
  const next = typeof state === 'object' && state !== null ? { ...state, url: path, as: path } : state;

  win.history.replaceState(next, '', path);
}
