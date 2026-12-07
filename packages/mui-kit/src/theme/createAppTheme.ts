import type { PaletteOptions, Theme, ThemeOptions } from '@mui/material/styles';
import { createTheme } from '@mui/material/styles';

import type { ColorMode } from '../color-mode/colorMode';

/** Paleta clara por defecto, neutra y con contraste WCAG AA. */
export const DEFAULT_LIGHT_PALETTE: PaletteOptions = {
  mode: 'light',
  primary: {
    main: '#1d4ed8',
    light: '#3b82f6',
    dark: '#1e40af',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#0284c7',
    light: '#38bdf8',
    dark: '#0369a1',
    contrastText: '#ffffff',
  },
  error: {
    main: '#b91c1c',
  },
  warning: {
    main: '#b45309',
  },
  info: {
    main: '#1d4ed8',
  },
  success: {
    main: '#15803d',
  },
  background: {
    default: '#f8fafc',
    paper: '#ffffff',
  },
  text: {
    primary: '#0f172a',
    secondary: '#475569',
  },
  divider: '#e2e8f0',
};

/**
 * Paleta oscura por defecto con variantes `.dark` legibles (>= 4.5:1 sobre `background.paper`)
 * para textos e indicadores coloreados con `<color>.dark`.
 */
export const DEFAULT_DARK_PALETTE: PaletteOptions = {
  mode: 'dark',
  primary: {
    main: '#60a5fa',
    light: '#93c5fd',
    dark: '#3b82f6',
    contrastText: '#0f172a',
  },
  secondary: {
    main: '#38bdf8',
    light: '#7dd3fc',
    dark: '#0ea5e9',
    contrastText: '#0f172a',
  },
  error: {
    main: '#fca5a5',
    dark: '#f87171',
  },
  warning: {
    main: '#fcd34d',
    dark: '#fbbf24',
  },
  info: {
    main: '#93c5fd',
    dark: '#60a5fa',
  },
  success: {
    main: '#86efac',
    dark: '#4ade80',
  },
  background: {
    default: '#0b1120',
    paper: '#162032',
  },
  text: {
    primary: '#f1f5f9',
    secondary: '#94a3b8',
  },
  divider: '#2d3c54',
};

export const DEFAULT_LIGHT_SHADOWS: Theme['shadows'] = [
  'none',
  '0px 2px 4px rgba(0,0,0,0.05)',
  '0px 4px 8px rgba(0,0,0,0.08)',
  '0px 8px 16px rgba(0,0,0,0.1)',
  '0px 12px 24px rgba(0,0,0,0.12)',
  '0px 16px 32px rgba(0,0,0,0.15)',
  '0px 20px 40px rgba(0,0,0,0.18)',
  '0px 24px 48px rgba(0,0,0,0.2)',
  '0px 2px 4px rgba(0,0,0,0.05)',
  '0px 4px 8px rgba(0,0,0,0.08)',
  '0px 8px 16px rgba(0,0,0,0.1)',
  '0px 12px 24px rgba(0,0,0,0.12)',
  '0px 16px 32px rgba(0,0,0,0.15)',
  '0px 20px 40px rgba(0,0,0,0.18)',
  '0px 24px 48px rgba(0,0,0,0.2)',
  '0px 2px 4px rgba(0,0,0,0.05)',
  '0px 4px 8px rgba(0,0,0,0.08)',
  '0px 8px 16px rgba(0,0,0,0.1)',
  '0px 12px 24px rgba(0,0,0,0.12)',
  '0px 16px 32px rgba(0,0,0,0.15)',
  '0px 20px 40px rgba(0,0,0,0.18)',
  '0px 24px 48px rgba(0,0,0,0.2)',
  '0px 2px 4px rgba(0,0,0,0.05)',
  '0px 4px 8px rgba(0,0,0,0.08)',
  '0px 8px 16px rgba(0,0,0,0.1)',
];

export const DEFAULT_DARK_SHADOWS: Theme['shadows'] = [
  'none',
  '0px 2px 4px rgba(0,0,0,0.3)',
  '0px 4px 8px rgba(0,0,0,0.35)',
  '0px 8px 16px rgba(0,0,0,0.4)',
  '0px 12px 24px rgba(0,0,0,0.45)',
  '0px 16px 32px rgba(0,0,0,0.5)',
  '0px 20px 40px rgba(0,0,0,0.55)',
  '0px 24px 48px rgba(0,0,0,0.6)',
  '0px 2px 4px rgba(0,0,0,0.3)',
  '0px 4px 8px rgba(0,0,0,0.35)',
  '0px 8px 16px rgba(0,0,0,0.4)',
  '0px 12px 24px rgba(0,0,0,0.45)',
  '0px 16px 32px rgba(0,0,0,0.5)',
  '0px 20px 40px rgba(0,0,0,0.55)',
  '0px 24px 48px rgba(0,0,0,0.6)',
  '0px 2px 4px rgba(0,0,0,0.3)',
  '0px 4px 8px rgba(0,0,0,0.35)',
  '0px 8px 16px rgba(0,0,0,0.4)',
  '0px 12px 24px rgba(0,0,0,0.45)',
  '0px 16px 32px rgba(0,0,0,0.5)',
  '0px 20px 40px rgba(0,0,0,0.55)',
  '0px 24px 48px rgba(0,0,0,0.6)',
  '0px 2px 4px rgba(0,0,0,0.3)',
  '0px 4px 8px rgba(0,0,0,0.35)',
  '0px 8px 16px rgba(0,0,0,0.4)',
];

export const DEFAULT_FONT_FAMILY = '"Inter", "Roboto", "Helvetica", "Arial", sans-serif';

export type CreateAppThemeOptions = {
  /** Modo de color activo (`light` o `dark`). */
  mode?: ColorMode;
  /** Sobrescrituras sobre la paleta clara por defecto. */
  lightPalette?: PaletteOptions;
  /** Sobrescrituras sobre la paleta oscura por defecto. */
  darkPalette?: PaletteOptions;
  /** Familia tipográfica base. */
  fontFamily?: string;
  /** Radio de borde base en píxeles (por defecto `12`). */
  borderRadius?: number;
  /** Sobrescrituras adicionales de tipografía. */
  typography?: ThemeOptions['typography'];
  /** Sombras personalizadas para modo claro. */
  lightShadows?: Theme['shadows'];
  /** Sombras personalizadas para modo oscuro. */
  darkShadows?: Theme['shadows'];
  /** Sobrescrituras adicionales de componentes MUI. */
  components?: ThemeOptions['components'];
  /** Paquetes de localización MUI (`coreEsES`, `dataGridEsES`, `datePickersEsES`, etc.). */
  locales?: object[];
  /** Opciones adicionales aplicadas al final sobre `createTheme`. */
  themeOptions?: ThemeOptions;
};

function mergePalette(base: PaletteOptions, override?: PaletteOptions): PaletteOptions {
  if (!override) return base;

  return {
    ...base,
    ...override,
    primary: { ...(base.primary as object), ...(override.primary as object) },
    secondary: { ...(base.secondary as object), ...(override.secondary as object) },
    error: { ...(base.error as object), ...(override.error as object) },
    warning: { ...(base.warning as object), ...(override.warning as object) },
    info: { ...(base.info as object), ...(override.info as object) },
    success: { ...(base.success as object), ...(override.success as object) },
    background: { ...base.background, ...override.background },
    text: { ...base.text, ...override.text },
  };
}

/**
 * Construye un tema Material UI v9 accesible y desacoplado de marca con foco por teclado visible,
 * botones deshabilitados legibles y soporte dual claro/oscuro.
 */
export function createAppTheme(options: CreateAppThemeOptions = {}): Theme {
  const {
    mode = 'light',
    lightPalette,
    darkPalette,
    fontFamily = DEFAULT_FONT_FAMILY,
    borderRadius = 12,
    typography,
    lightShadows = DEFAULT_LIGHT_SHADOWS,
    darkShadows = DEFAULT_DARK_SHADOWS,
    components,
    locales = [],
    themeOptions,
  } = options;

  const palette =
    mode === 'light'
      ? mergePalette(DEFAULT_LIGHT_PALETTE, lightPalette)
      : mergePalette(DEFAULT_DARK_PALETTE, darkPalette);

  const baseOptions: ThemeOptions = {
    palette: { ...palette, mode },
    typography:
      typeof typography === 'function'
        ? typography
        : {
            fontFamily,
            h4: { fontWeight: 700 },
            h5: { fontWeight: 600 },
            h6: { fontWeight: 600 },
            ...typography,
          },
    shape: {
      borderRadius,
    },
    shadows: mode === 'light' ? lightShadows : darkShadows,
    components: {
      MuiButtonBase: {
        styleOverrides: {
          root: ({ theme }) => ({
            '&.Mui-focusVisible': {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: 2,
            },
          }),
        },
      },
      MuiMenuItem: { styleOverrides: { root: { '&.Mui-focusVisible': { outlineOffset: -2 } } } },
      MuiListItemButton: { styleOverrides: { root: { '&.Mui-focusVisible': { outlineOffset: -2 } } } },
      MuiTab: { styleOverrides: { root: { '&.Mui-focusVisible': { outlineOffset: -2 } } } },
      MuiButton: {
        styleOverrides: {
          contained: ({ theme }) => ({
            '&.Mui-disabled': {
              backgroundImage: 'none !important',
              backgroundColor: `${theme.palette.action.disabledBackground} !important`,
              boxShadow: 'none !important',
              color: theme.palette.text.disabled,
            },
          }),
        },
      },
      ...components,
    },
  };

  return createTheme(baseOptions, ...(themeOptions ? [themeOptions] : []), ...locales);
}

/**
 * Crea una fábrica de temas con caché por modo (`light` / `dark`), de modo que alternar
 * entre claro y oscuro reutilice la instancia construida sin recalcular el tema.
 */
export function createCachedThemeFactory(
  baseOptions: Omit<CreateAppThemeOptions, 'mode'> = {},
): (mode: ColorMode) => Theme {
  const cache: Partial<Record<ColorMode, Theme>> = {};

  return (mode: ColorMode): Theme => {
    cache[mode] ??= createAppTheme({ ...baseOptions, mode });

    return cache[mode];
  };
}

export default createAppTheme;
