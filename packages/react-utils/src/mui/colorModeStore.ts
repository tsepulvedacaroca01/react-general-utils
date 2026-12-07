'use client';

/**
 * Stores externos de navegador para la preferencia de modo de color y el esquema del sistema,
 * consumibles con `useSyncExternalStore` y sincronizados con View Transitions.
 */
import { flushSync } from 'react-dom';

import type { ColorMode, ColorModePreference } from './colorMode';
import {
  COLOR_MODE_ATTRIBUTE,
  COLOR_MODE_COOKIE,
  highchartsSchemeClass,
  isColorMode,
  parseColorModePreference,
  readCookie,
  resolveColorMode,
  serializeColorModeCookie,
  SYSTEM_COLOR_SCHEME_COOKIE,
} from './colorMode';
import {
  COLOR_MODE_TRANSITION_ATTRIBUTE,
  prefersReducedMotion,
  shouldAnimateColorModeChange,
} from './colorModeTransition';

const DARK_QUERY = '(prefers-color-scheme: dark)';

const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function isSecurePage(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'https:';
}

export function subscribePreference(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getPreferenceSnapshot(): ColorModePreference {
  return parseColorModePreference(readCookie(document.cookie, COLOR_MODE_COOKIE));
}

let transitionId = 0;
let transitionSuppressed = false;

export function setColorModeTransitionSuppressed(suppressed: boolean): void {
  transitionSuppressed = suppressed;
}

function ignore(): void {
  // Una transición omitida o abortada rechaza sus promesas; no constituye error.
}

function runColorModeChange(change: () => void, to: ColorMode): void {
  const root = document.documentElement;
  const animate = shouldAnimateColorModeChange({
    from: getRenderedColorMode(),
    to,
    supported: typeof document.startViewTransition === 'function',
    reducedMotion: prefersReducedMotion(window),
    suppressed: transitionSuppressed,
    hidden: document.visibilityState === 'hidden',
  });

  if (!animate) {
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
    const transition = document.startViewTransition(() => {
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

export function setColorModePreference(preference: ColorModePreference): void {
  runColorModeChange(
    () => {
      document.cookie = serializeColorModeCookie(COLOR_MODE_COOKIE, preference, isSecurePage());

      notify();
    },
    resolveColorMode(preference, getSystemSchemeSnapshot()),
  );
}

const systemListeners = new Set<() => void>();

let systemQuery: MediaQueryList | undefined;

function onSystemSchemeChange() {
  runColorModeChange(
    () => {
      for (const listener of systemListeners) listener();
    },
    resolveColorMode(getPreferenceSnapshot(), getSystemSchemeSnapshot()),
  );
}

/** Comparte un único listener de `matchMedia` entre todos los suscriptores. */
export function subscribeSystemScheme(listener: () => void): () => void {
  if (typeof window.matchMedia !== 'function') return () => undefined;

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

export function getSystemSchemeSnapshot(): ColorMode {
  if (typeof window.matchMedia !== 'function') return 'light';

  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

/** Recuerda el último esquema del sistema en una cookie para el próximo SSR. */
export function rememberSystemScheme(scheme: ColorMode): void {
  if (readCookie(document.cookie, SYSTEM_COLOR_SCHEME_COOKIE) === scheme) return;

  document.cookie = serializeColorModeCookie(SYSTEM_COLOR_SCHEME_COOKIE, scheme, isSecurePage());
}

/** Lee el modo renderizado inicialmente en `<html data-color-mode="...">` (`light` por defecto). */
export function getRenderedColorMode(): ColorMode {
  if (typeof document === 'undefined') return 'light';

  const rendered = document.documentElement.getAttribute(COLOR_MODE_ATTRIBUTE);

  return isColorMode(rendered) ? rendered : 'light';
}

/** Sincroniza `<html>` con el modo activo (`data-color-mode`, `color-scheme` y clases de Highcharts). */
export function applyColorModeToDocument(mode: ColorMode): void {
  const root = document.documentElement;

  root.setAttribute(COLOR_MODE_ATTRIBUTE, mode);
  root.style.colorScheme = mode;
  root.classList.toggle(highchartsSchemeClass('light'), mode === 'light');
  root.classList.toggle(highchartsSchemeClass('dark'), mode === 'dark');
}
