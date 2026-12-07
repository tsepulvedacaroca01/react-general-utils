'use client';

import React from 'react';

import type { ColorMode, ColorModePreference } from './colorMode';
import { DEFAULT_COLOR_MODE_PREFERENCE } from './colorMode';

export type ColorModeContextValue = {
  /** Preferencia elegida por el usuario (`light`, `dark` o `system`). */
  preference: ColorModePreference;
  /** Modo efectivamente aplicado (`light` o `dark`). */
  mode: ColorMode;
  setPreference: (preference: ColorModePreference) => void;
};

export const ColorModeContext = React.createContext<ColorModeContextValue>({
  preference: DEFAULT_COLOR_MODE_PREFERENCE,
  mode: 'light',
  setPreference: () => undefined,
});

/** Accede al modo de color activo y permite cambiar la preferencia del usuario. */
export function useColorMode(): ColorModeContextValue {
  return React.useContext(ColorModeContext);
}
