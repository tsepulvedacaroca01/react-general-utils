'use client';

import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import type { Theme } from '@mui/material/styles';
import { ThemeProvider } from '@mui/material/styles';
import React from 'react';

import { createCachedThemeFactory } from '../theme/createAppTheme';
import type { ColorMode, ColorModePreference } from './colorMode';
import {
  COLOR_MODE_ATTRIBUTE,
  COLOR_MODE_COOKIE,
  DEFAULT_COLOR_MODE_PREFERENCE,
  resolveColorMode,
  SYSTEM_COLOR_SCHEME_COOKIE,
} from './colorMode';
import { createColorModeStore } from './colorModeStore';
import { getColorModeTransitionCss } from './colorModeTransition';
import { ColorModeContext } from './ColorModeContext';

export type ColorModeProviderProps = {
  /** Modo inicial leído en servidor (por ejemplo desde la cabecera `Cookie`). */
  initialMode?: ColorMode;
  /** Fuerza un único modo para páginas que no alternan tema (p. ej. landing pública). */
  forcedMode?: ColorMode;
  /** Nombre de la cookie principal de preferencia (por defecto `color_mode`). */
  cookieName?: string;
  /** Nombre de la cookie para el esquema del sistema (por defecto `color_scheme`). */
  systemCookieName?: string;
  /** Clave opcional en `localStorage` para sincronizar la preferencia. */
  storageKey?: string;
  /** Atributo escrito en `<html>` (por defecto `data-color-mode`). */
  attributeName?: string;
  /** Prefijo opcional de clase CSS en `<html>` (p. ej. `highcharts`). */
  schemeClassPrefix?: string;
  /** Fábrica que retorna el `Theme` de MUI para cada modo (`light` / `dark`). */
  themeFactory?: (mode: ColorMode) => Theme;
  /** Monta `<CssBaseline enableColorScheme />` (por defecto `true`). */
  enableCssBaseline?: boolean;
  /** Inyecta estilos globales para el cross-fade de View Transitions (por defecto `true`). */
  enableTransitionStyles?: boolean;
  children: React.ReactNode;
};

const defaultThemeFactory = createCachedThemeFactory();

function getServerPreference(): ColorModePreference {
  return DEFAULT_COLOR_MODE_PREFERENCE;
}

function getServerSystemScheme(): ColorMode {
  return 'light';
}

const COLOR_MODE_TRANSITION_STYLES = getColorModeTransitionCss();

/**
 * Proveedor de tema Material UI con persistencia SSR por cookies (y `localStorage` opcional),
 * seguimiento de `prefers-color-scheme` y cross-fade progresivo con View Transitions.
 */
function ColorModeProvider({
  initialMode,
  forcedMode,
  cookieName = COLOR_MODE_COOKIE,
  systemCookieName = SYSTEM_COLOR_SCHEME_COOKIE,
  storageKey,
  attributeName = COLOR_MODE_ATTRIBUTE,
  schemeClassPrefix,
  themeFactory = defaultThemeFactory,
  enableCssBaseline = true,
  enableTransitionStyles = true,
  children,
}: ColorModeProviderProps) {
  const store = React.useMemo(
    () =>
      createColorModeStore({
        cookieName,
        systemCookieName,
        storageKey,
        attributeName,
        schemeClassPrefix,
      }),
    [cookieName, systemCookieName, storageKey, attributeName, schemeClassPrefix],
  );

  const subscribeAll = React.useCallback(
    (listener: () => void) => {
      const unsubscribePreference = store.subscribePreference(listener);
      const unsubscribeSystem = store.subscribeSystemScheme(listener);

      return () => {
        unsubscribePreference();
        unsubscribeSystem();
      };
    },
    [store],
  );

  const getModeSnapshot = React.useCallback(
    (): ColorMode => resolveColorMode(store.getPreferenceSnapshot(), store.getSystemSchemeSnapshot()),
    [store],
  );

  const getServerMode = React.useCallback(
    () => initialMode ?? store.getRenderedColorMode(),
    [initialMode, store],
  );

  const chosenMode = React.useSyncExternalStore(subscribeAll, getModeSnapshot, getServerMode);
  const mode = forcedMode ?? chosenMode;
  const preference = React.useSyncExternalStore(
    store.subscribePreference,
    store.getPreferenceSnapshot,
    getServerPreference,
  );
  const systemScheme = React.useSyncExternalStore(
    store.subscribeSystemScheme,
    store.getSystemSchemeSnapshot,
    getServerSystemScheme,
  );

  React.useEffect(() => {
    store.applyColorModeToDocument(mode);
  }, [store, mode]);

  const isForced = forcedMode !== undefined;

  React.useEffect(() => {
    store.setColorModeTransitionSuppressed(isForced);

    return () => store.setColorModeTransitionSuppressed(false);
  }, [store, isForced]);

  React.useEffect(() => {
    if (preference === 'system') store.rememberSystemScheme(systemScheme);
  }, [store, preference, systemScheme]);

  const value = React.useMemo(
    () => ({ preference, mode, setPreference: store.setColorModePreference }),
    [preference, mode, store],
  );

  const theme = React.useMemo(() => themeFactory(mode), [themeFactory, mode]);

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        {enableCssBaseline && <CssBaseline enableColorScheme />}
        {enableTransitionStyles && <GlobalStyles styles={COLOR_MODE_TRANSITION_STYLES} />}
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export default ColorModeProvider;
