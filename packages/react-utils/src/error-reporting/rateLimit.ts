const WINDOW_MS = 60_000;
const MAX_TRACKED_FINGERPRINTS = 200;

export type RateLimiterOptions = {
  /** Máximo de eventos permitidos en una ventana deslizante de un minuto. */
  globalPerMinute?: number;
  now?: () => number;
};

export type RateLimiter = {
  /** Devuelve `true` (y contabiliza el evento) cuando el fingerprint puede enviarse ahora. */
  allow: (fingerprint: string) => boolean;
  reset: () => void;
};

const QUOTED = /'[^']{1,200}'|"[^"]{1,200}"/g;
const UUID = /\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g;
const HEX = /\b[0-9a-fA-F]{12,}\b/g;
const NUMBER = /\b\d+(?:[.,]\d+)*\b/g;
const SPACES = /\s+/g;

export function normalizeMessage(message: string): string {
  return (message || '')
    .replace(QUOTED, '<s>')
    .replace(UUID, '<uuid>')
    .replace(HEX, '<hex>')
    .replace(NUMBER, '<n>')
    .replace(SPACES, ' ')
    .trim()
    .slice(0, 200);
}

/** Clave local de deduplicación combinando nombre, mensaje normalizado y patrón de ruta. */
export function localFingerprint(name: string, message: string, route: string): string {
  return `${name}\u001f${normalizeMessage(message)}\u001f${route}`;
}

export function createRateLimiter({ globalPerMinute = 20, now = () => Date.now() }: RateLimiterOptions = {}): RateLimiter {
  const lastSent = new Map<string, number>();
  let sentAt: number[] = [];

  return {
    allow(fingerprint) {
      const current = now();

      sentAt = sentAt.filter((time) => current - time < WINDOW_MS);

      if (sentAt.length >= globalPerMinute) return false;

      const previous = lastSent.get(fingerprint);

      if (previous !== undefined && current - previous < WINDOW_MS) return false;

      if (lastSent.size >= MAX_TRACKED_FINGERPRINTS) {
        lastSent.forEach((time, key) => {
          if (current - time >= WINDOW_MS) lastSent.delete(key);
        });

        if (lastSent.size >= MAX_TRACKED_FINGERPRINTS) lastSent.clear();
      }

      lastSent.set(fingerprint, current);
      sentAt.push(current);

      return true;
    },
    reset() {
      lastSent.clear();
      sentAt = [];
    },
  };
}
