'use client';

/**
 * Store externo en el navegador para la preferencia de modo de color y el esquema del sistema,
 * pensado para consumirse con `useSyncExternalStore` sin desajustes de hidratación.
 */
import { flushSync } from 'react-dom';

import type { ColorMode, ColorModePreference } from './colorMode';
import {
  COLOR_MODE_ATTRIBUTE,
  COLOR_MODE_COOKIE,
  isColorMode,
  parseColorModePreference,
  readCookie,
  resolveColorMode,
  schemeClass,
  serializeColorModeCookie,
  SYSTEM_COLOR_SCHEME_COOKIE,
} from './colorMode';
import {
  COLOR_MODE_TRANSITION_ATTRIBUTE,
  prefersReducedMotion,
  shouldAnimateColorModeChange,
} from './colorModeTransition';

const DARK_QUERY = '(prefers-color-scheme: dark)';

export type ColorModeStoreOptions = {
  /** Nombre de la cookie principal de preferencia (por defecto `color_mode`). */
  cookieName?: string;
  /** Nombre de la cookie del esquema del sistema (por defecto `color_scheme`). */
  systemCookieName?: string;
  /** Clave opcional de `localStorage` para sincronizar la preferencia además de la cookie. */
  storageKey?: string;
  /** Atributo aplicado en `<html>` (por defecto `data-color-mode`). */
  attributeName?: string;
  /** Prefijo opcional de clases CSS aplicadas en `<html>` (p. ej. `highcharts` -> `highcharts-dark`). */
  schemeClassPrefix?: string;
};

export type ColorModeStore = {
  subscribePreference: (listener: () => void) => () => void;
  getPreferenceSnapshot: () => ColorModePreference;
  setColorModePreference: (preference: ColorModePreference) => void;
  setColorModeTransitionSuppressed: (suppressed: boolean) => void;
  subscribeSystemScheme: (listener: () => void) => () => void;
  getSystemSchemeSnapshot: () => ColorMode;
  rememberSystemScheme: (scheme: ColorMode) => void;
  getRenderedColorMode: () => ColorMode;
  applyColorModeToDocument: (mode: ColorMode) => void;
};

function isSecurePage(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'https:';
}

function ignore(): void {
  // Una ViewTransition abortada rechaza sus promesas; no es un error operativo.
}

function readStorage(storageKey: string | undefined): string | null {
  if (!storageKey || typeof window === 'undefined') return null;

  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function writeStorage(storageKey: string | undefined, value: string): void {
  if (!storageKey || typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(storageKey, value);
  } catch {
    // Almacenamiento bloqueado o modo privado.
  }
}

/** Crea un store parametrizado de modo de color (cookies + `localStorage` opcional + `matchMedia`). */
export function createColorModeStore(options: ColorModeStoreOptions = {}): ColorModeStore {
  const {
    cookieName = COLOR_MODE_COOKIE,
    systemCookieName = SYSTEM_COLOR_SCHEME_COOKIE,
    storageKey,
    attributeName = COLOR_MODE_ATTRIBUTE,
    schemeClassPrefix,
  } = options;

  const listeners = new Set<() => void>();
  const systemListeners = new Set<() => void>();
  let systemQuery: MediaQueryList | undefined;
  let transitionId = 0;
  let transitionSuppressed = false;

  function notify() {
    for (const listener of listeners) listener();
  }

  function getRenderedColorMode(): ColorMode {
    if (typeof document === 'undefined') return 'light';

    const rendered = document.documentElement.getAttribute(attributeName);

    return isColorMode(rendered) ? rendered : 'light';
  }

  function getPreferenceSnapshot(): ColorModePreference {
    if (typeof document === 'undefined') return 'light';

    const fromCookie = readCookie(document.cookie, cookieName);
    if (fromCookie !== undefined) return parseColorModePreference(fromCookie);

    const fromStorage = readStorage(storageKey);
    if (fromStorage !== null) return parseColorModePreference(fromStorage);

    return parseColorModePreference(undefined);
  }

  function getSystemSchemeSnapshot(): ColorMode {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';

    return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
  }

  function runColorModeChange(change: () => void, to: ColorMode): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      change();

      return;
    }

    const root = document.documentElement;
    const docWithTransition = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        updateCallbackDone: Promise<void>;
        finished: Promise<void>;
      };
    };

    const animate = shouldAnimateColorModeChange({
      from: getRenderedColorMode(),
      to,
      supported: typeof docWithTransition.startViewTransition === 'function',
      reducedMotion: prefersReducedMotion(window),
      suppressed: transitionSuppressed,
      hidden: document.visibilityState === 'hidden',
    });

    if (!animate || !docWithTransition.startViewTransition) {
      change();

      return;
    }

    transitionId += 1;
    const id = transitionId;
    const clear = () => {
      if (id === transitionId) root.removeAttribute(COLOR_MODE_TRANSITION_ATTRIBUTE);
    };

    root.setAttribute(COLOR_MODE_TRANSITION_ATTRIBUTE, to);

    try {
      const transition = docWithTransition.startViewTransition(() => {
        flushSync(change);
      });

      transition.ready.catch(ignore);
      transition.updateCallbackDone.catch(ignore);
      transition.finished.then(clear, clear);
    } catch {
      clear();
      change();
    }
  }

  function setColorModePreference(preference: ColorModePreference): void {
    runColorModeChange(
      () => {
        if (typeof document !== 'undefined') {
          document.cookie = serializeColorModeCookie(cookieName, preference, isSecurePage());
        }
        writeStorage(storageKey, preference);
        notify();
      },
      resolveColorMode(preference, getSystemSchemeSnapshot()),
    );
  }

  function onSystemSchemeChange() {
    runColorModeChange(
      () => {
        for (const listener of systemListeners) listener();
      },
      resolveColorMode(getPreferenceSnapshot(), getSystemSchemeSnapshot()),
    );
  }

  function subscribePreference(listener: () => void): () => void {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }

  function subscribeSystemScheme(listener: () => void): () => void {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return () => undefined;
    }

    if (systemListeners.size === 0) {
      systemQuery = window.matchMedia(DARK_QUERY);
      systemQuery.addEventListener('change', onSystemSchemeChange);
    }

    systemListeners.add(listener);

    return () => {
      systemListeners.delete(listener);

      if (systemListeners.size === 0) {
        systemQuery?.removeEventListener('change', onSystemSchemeChange);
        systemQuery = undefined;
      }
    };
  }

  function rememberSystemScheme(scheme: ColorMode): void {
    if (typeof document === 'undefined') return;
    if (readCookie(document.cookie, systemCookieName) === scheme) return;

    document.cookie = serializeColorModeCookie(systemCookieName, scheme, isSecurePage());
  }

  function applyColorModeToDocument(mode: ColorMode): void {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;

    root.setAttribute(attributeName, mode);
    root.style.colorScheme = mode;

    if (schemeClassPrefix) {
      root.classList.toggle(schemeClass('light', schemeClassPrefix), mode === 'light');
      root.classList.toggle(schemeClass('dark', schemeClassPrefix), mode === 'dark');
    }
  }

  return {
    subscribePreference,
    getPreferenceSnapshot,
    setColorModePreference,
    setColorModeTransitionSuppressed: (suppressed: boolean) => {
      transitionSuppressed = suppressed;
    },
    subscribeSystemScheme,
    getSystemSchemeSnapshot,
    rememberSystemScheme,
    getRenderedColorMode,
    applyColorModeToDocument,
  };
}

const defaultStore = createColorModeStore();

export const subscribePreference = defaultStore.subscribePreference;
export const getPreferenceSnapshot = defaultStore.getPreferenceSnapshot;
export const setColorModePreference = defaultStore.setColorModePreference;
export const setColorModeTransitionSuppressed = defaultStore.setColorModeTransitionSuppressed;
export const subscribeSystemScheme = defaultStore.subscribeSystemScheme;
export const getSystemSchemeSnapshot = defaultStore.getSystemSchemeSnapshot;
export const rememberSystemScheme = defaultStore.rememberSystemScheme;
export const getRenderedColorMode = defaultStore.getRenderedColorMode;
export const applyColorModeToDocument = defaultStore.applyColorModeToDocument;
