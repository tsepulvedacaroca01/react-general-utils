/**
 * Pila pura de navegación por pestaña y etiquetas humanas por ruta para enlaces «Volver a…».
 * Toda la lógica es pura y comprobable sin navegador; la persistencia en `sessionStorage` vive
 * en `navigationStore.ts`.
 */

export const NAVIGATION_STORAGE_KEY = 'navigation-origin-v1';

/** Pasado este lapso la entrada se descarta por pertenecer a una sesión de trabajo anterior. */
export const NAVIGATION_MAX_AGE_MS = 12 * 60 * 60 * 1000;
export const MAX_NAVIGATION_ENTRIES = 20;
export const MAX_PAGE_LABELS = 40;

export type NavigationEntry = {
  /** Identidad de la página: pathname sin query ni hash (`/companies/<uuid>`). */
  path: string;
  /** Página tal como se dejó: path + query (filtros, página, orden, pestaña). */
  href: string;
  /** `history.state.key` de la entrada del navegador que ocupa esta página (`null` si se desconoce). */
  key: string | null;
  /** `history.state.key` de la entrada inmediatamente anterior (`null` si se desconoce). */
  prevKey: string | null;
  savedAt: number;
};

/** Sección padre de un detalle para construir migas de pan cuando la ruta por sí sola no basta. */
export type PageParent = { label: string; href: string };

export type PageLabel = {
  /** Título corto legible de la página (por ejemplo, un código o nombre de entidad). */
  label: string;
  /** Sustantivo con artículo que antecede a `label` (por ejemplo, «la empresa», «el documento»). */
  kind?: string;
  /** Padre explícito para breadcrumbs cuando un detalle pertenece a más de un listado posible. */
  parent?: PageParent;
  savedAt: number;
};

export type NavigationState = {
  stack: NavigationEntry[];
  /** Etiquetas indexadas por `path`. */
  labels: Record<string, PageLabel>;
};

export const EMPTY_NAVIGATION_STATE: NavigationState = { stack: [], labels: {} };

export const DEFAULT_AUTH_PATHS: readonly string[] = [
  '/login',
  '/acceder',
  '/registro',
  '/recuperar-contrasena',
];

/** Valida que un destino guardado sea siempre una ruta interna relativa a la aplicación. */
export function isInternalPath(path: unknown): path is string {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && !path.includes('://');
}

/** Separa `/a/b?x=1#h` en su identidad (`/a/b`) y el `href` recordable (`/a/b?x=1`). */
export function splitHref(rawHref: string): { path: string; href: string } {
  const withoutHash = rawHref.split('#')[0];
  const [pathname] = withoutHash.split('?');
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const query = withoutHash.slice(pathname.length);

  return { path: path || '/', href: `${path || '/'}${query}` };
}

export function isAuthPath(path: string, authPaths: readonly string[] = DEFAULT_AUTH_PATHS): boolean {
  return authPaths.some((authPath) => path === authPath || path.startsWith(`${authPath}/`));
}

/**
 * Descarta rutas que no tienen sentido como origen de un botón «Volver» (acceso, errores,
 * formularios de creación/edición o fichas imprimibles).
 */
export function isReturnableOrigin(
  path: string,
  authPaths: readonly string[] = DEFAULT_AUTH_PATHS,
): boolean {
  if (isAuthPath(path, authPaths)) return false;
  if (path === '/404' || path === '/500' || path === '/_error') return false;
  if (path.endsWith('/crear') || path.includes('/crear/')) return false;
  if (path.includes('/editar/')) return false;
  if (path.endsWith('/ficha')) return false;

  return true;
}

/**
 * Registra la visita a `visit.href` manteniendo la pila limpia:
 * - cambios de query o `replace` sobre la misma entrada reemplazan la cima;
 * - volver a una ruta ya presente en la pila recorta el ciclo hasta ella;
 * - en cualquier otro caso se apila con techo `MAX_NAVIGATION_ENTRIES`.
 */
export function recordNavigation(
  state: NavigationState,
  visit: { href: string; key: string | null },
  now = Date.now(),
): NavigationState {
  const { path, href } = splitHref(visit.href);
  const { stack } = state;
  const top = stack.length > 0 ? stack[stack.length - 1] : null;

  let base = stack;
  let prevKey: string | null = top?.key ?? null;
  let key = visit.key;

  const sameKeyIndex = visit.key === null ? -1 : stack.map((entry) => entry.key).lastIndexOf(visit.key);

  if (sameKeyIndex !== -1) {
    const existing = stack[sameKeyIndex];

    if (existing.path === path) {
      const entry: NavigationEntry = { ...existing, href, savedAt: now };

      return { ...state, stack: [...stack.slice(0, sameKeyIndex), entry] };
    }

    base = stack.slice(0, sameKeyIndex);
    prevKey = existing.prevKey;
  } else if (top && top.path === path && visit.key === null) {
    base = stack.slice(0, -1);
    prevKey = top.prevKey;
    key = null;
  }

  const earlierIndex = base.map((entry) => entry.path).lastIndexOf(path);
  if (earlierIndex !== -1) {
    base = base.slice(0, earlierIndex);
  }

  const entry: NavigationEntry = { path, href, key, prevKey, savedAt: now };
  const nextStack = [...base, entry].slice(-MAX_NAVIGATION_ENTRIES);

  return { ...state, stack: nextStack };
}

export type PreviousEntry = {
  entry: NavigationEntry;
  /** `true` solo cuando `router.back()` aterriza exactamente en `entry`. */
  canUseBack: boolean;
};

/**
 * Devuelve la página a la que debe regresar «Volver» desde `currentPath`, o `null` si no existe
 * un origen válido y reciente.
 */
export function getPreviousEntry(
  state: NavigationState,
  currentPath: string,
  isReturnable: (path: string) => boolean = isReturnableOrigin,
  now = Date.now(),
): PreviousEntry | null {
  const { stack } = state;
  const currentIndex = stack.map((entry) => entry.path).lastIndexOf(currentPath);
  const start = currentIndex === -1 ? stack.length - 1 : currentIndex - 1;

  for (let index = start; index >= 0; index -= 1) {
    const candidate = stack[index];

    if (candidate.path !== currentPath && isReturnable(candidate.path)) {
      if (now - candidate.savedAt > NAVIGATION_MAX_AGE_MS) return null;

      const current = currentIndex === -1 ? null : stack[currentIndex];
      const canUseBack =
        current !== null
        && index === currentIndex - 1
        && current.prevKey !== null
        && current.prevKey === candidate.key;

      return { entry: candidate, canUseBack };
    }
  }

  return null;
}

/** Registra el título humano de `path` descartando las etiquetas más antiguas sobre `MAX_PAGE_LABELS`. */
export function setPageLabel(
  state: NavigationState,
  path: string,
  label: string,
  kind: string | undefined,
  parent: PageParent | undefined,
  now = Date.now(),
): NavigationState {
  const current = state.labels[path];
  if (
    current
    && current.label === label
    && current.kind === kind
    && current.parent?.label === parent?.label
    && current.parent?.href === parent?.href
  ) {
    return state;
  }

  const labels = {
    ...state.labels,
    [path]: { label, ...(kind ? { kind } : {}), ...(parent ? { parent } : {}), savedAt: now },
  };
  const paths = Object.keys(labels);

  if (paths.length > MAX_PAGE_LABELS) {
    paths
      .sort((a, b) => labels[a].savedAt - labels[b].savedAt)
      .slice(0, paths.length - MAX_PAGE_LABELS)
      .forEach((oldPath) => {
        delete labels[oldPath];
      });
  }

  return { ...state, labels };
}

/** Parsea el valor almacenado defensivamente: cualquier dato corrupto o externo retorna estado vacío. */
export function parseNavigationState(raw: string | null): NavigationState {
  if (!raw) return EMPTY_NAVIGATION_STATE;

  try {
    const value = JSON.parse(raw) as Partial<NavigationState> | null;
    if (!value || typeof value !== 'object' || !Array.isArray(value.stack)) return EMPTY_NAVIGATION_STATE;

    const stack = value.stack.filter(
      (entry): entry is NavigationEntry =>
        Boolean(entry)
        && isInternalPath(entry.path)
        && isInternalPath(entry.href)
        && typeof entry.savedAt === 'number'
        && (entry.key === null || typeof entry.key === 'string')
        && (entry.prevKey === null || typeof entry.prevKey === 'string'),
    );

    const labels: Record<string, PageLabel> = {};
    Object.entries(value.labels ?? {}).forEach(([path, label]) => {
      if (isInternalPath(path) && label && typeof label.label === 'string' && typeof label.savedAt === 'number') {
        labels[path] = {
          label: label.label,
          ...(typeof label.kind === 'string' ? { kind: label.kind } : {}),
          ...(label.parent && typeof label.parent.label === 'string' && isInternalPath(label.parent.href)
            ? { parent: { label: label.parent.label, href: label.parent.href } }
            : {}),
          savedAt: label.savedAt,
        };
      }
    });

    return { stack, labels };
  } catch {
    return EMPTY_NAVIGATION_STATE;
  }
}
