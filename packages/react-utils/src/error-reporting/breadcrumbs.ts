import type { Breadcrumb, BreadcrumbBuffer, BreadcrumbType } from './types';

export type { Breadcrumb, BreadcrumbBuffer, BreadcrumbType } from './types';

export const MAX_BREADCRUMBS = 30;

/**
 * Buffer circular de los últimos eventos previos a un error (navegación, clics, llamadas HTTP).
 * Puro y con reloj inyectable.
 */
export function createBreadcrumbBuffer(
  max: number = MAX_BREADCRUMBS,
  now: () => number = () => Date.now(),
): BreadcrumbBuffer {
  let items: Breadcrumb[] = [];

  return {
    add(type, data) {
      try {
        items.push({ t: now(), type, data: { ...data } });

        if (items.length > max) items = items.slice(items.length - max);
      } catch {
        // Los breadcrumbs nunca deben interrumpir la aplicación.
      }
    },
    snapshot() {
      return items.map((item) => ({ ...item }));
    },
    clear() {
      items = [];
    },
  };
}

/** Buffer compartido por defecto del reporter. */
export const breadcrumbs = createBreadcrumbBuffer();
