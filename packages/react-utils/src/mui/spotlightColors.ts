import type { Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';

/**
 * Color del velo oscuro para resaltados y tours guiados en cada modo: en modo claro usa un
 * tinte de `primary.dark`, y en modo oscuro usa negro ligeramente más denso.
 */
export function getSpotlightDim(theme: Theme, opacity = 0.5): string {
  if (theme.palette.mode === 'dark') {
    return alpha(theme.palette.common.black, Math.min(opacity + 0.15, 0.85));
  }

  return alpha(theme.palette.primary.dark, opacity);
}

export type SpotlightArrowColors = { fill: string; stroke: string };

/** Colores de relleno y borde de la flecha indicadora sobre el velo del spotlight. */
export function getSpotlightArrowColors(theme: Theme): SpotlightArrowColors {
  if (theme.palette.mode === 'dark') {
    return { fill: theme.palette.primary.main, stroke: theme.palette.common.black };
  }

  return { fill: theme.palette.common.white, stroke: theme.palette.primary.main };
}
