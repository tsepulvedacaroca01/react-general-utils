/**
 * Lógica pura para recordar la posición vertical de scroll de cada ruta (`path + query`)
 * dentro de la sesión del navegador.
 */

export const SCROLL_STORAGE_KEY = 'scroll-memory-v1';

/** Pasado este lapso la posición guardada se descarta. */
export const SCROLL_MAX_AGE_MS = 12 * 60 * 60 * 1000;
export const MAX_SCROLL_ENTRIES = 60;

export type ScrollMemory = Record<string, { y: number; savedAt: number }>;

/** Parsea defensivamente el JSON almacenado en `sessionStorage`. */
export function parseScrollMemory(raw: string | null): ScrollMemory {
  if (!raw) return {};

  try {
    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};

    const memory: ScrollMemory = {};

    for (const [href, value] of Object.entries(parsed)) {
      const { y, savedAt } = (value ?? {}) as { y?: unknown; savedAt?: unknown };

      if (typeof y === 'number' && Number.isFinite(y) && y > 0 && typeof savedAt === 'number') {
        memory[href] = { y, savedAt };
      }
    }

    return memory;
  } catch {
    return {};
  }
}

/**
 * Registra la posición `y` para `href`. Si `y <= 0` olvida la entrada, y conserva únicamente
 * las `MAX_SCROLL_ENTRIES` páginas más recientes.
 */
export function rememberScroll(
  memory: ScrollMemory,
  href: string,
  y: number,
  now = Date.now(),
): ScrollMemory {
  const { [href]: _forgotten, ...others } = memory;

  if (!Number.isFinite(y) || y <= 0) return others;

  const entries = Object.entries({ ...others, [href]: { y: Math.round(y), savedAt: now } });
  const newest = entries.sort(([, a], [, b]) => b.savedAt - a.savedAt).slice(0, MAX_SCROLL_ENTRIES);

  return Object.fromEntries(newest);
}

/** Devuelve la posición guardada para `href`, o `null` si no existe o expiró. */
export function recallScroll(memory: ScrollMemory, href: string, now = Date.now()): number | null {
  const entry = memory[href];

  if (!entry || now - entry.savedAt > SCROLL_MAX_AGE_MS) return null;

  return entry.y;
}
