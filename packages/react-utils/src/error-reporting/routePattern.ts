/**
 * Normaliza segmentos dinámicos (`/a/3f2c…/b/42/` -> `/a/:id/b/:id/`) para agrupar rutas
 * y evitar que identificadores, UUIDs o correos viajen como parte de la ruta.
 */

const UUID_SEGMENT = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
const DIGITS_SEGMENT = /^\d+$/;
const OPAQUE_SEGMENT = /^(?=.*\d)[A-Za-z0-9_.-]{20,}$/;
const MAX_LENGTH = 200;

export function routePattern(path: string): string {
  if (!path) return '';

  const joined = path
    .split('/')
    .map((segment) =>
      UUID_SEGMENT.test(segment) || DIGITS_SEGMENT.test(segment) || OPAQUE_SEGMENT.test(segment) || segment.includes('@')
        ? ':id'
        : segment,
    )
    .join('/');

  return joined.length <= MAX_LENGTH ? joined : `${joined.slice(0, MAX_LENGTH - 1)}…`;
}
