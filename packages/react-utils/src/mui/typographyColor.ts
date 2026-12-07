/**
 * Traduce los alias históricos de la prop `color` de `Typography` a rutas válidas de `sx`
 * compatibles con MUI v7 y v9 (`'error'` -> `'error.main'`, `'textSecondary'` -> `'text.secondary'`).
 * Rutas del tema y colores CSS pasan sin cambios.
 */
const COLOR_PROP_TO_SX: Record<string, string> = {
  primary: 'primary.main',
  secondary: 'secondary.main',
  error: 'error.main',
  warning: 'warning.main',
  info: 'info.main',
  success: 'success.main',
  textPrimary: 'text.primary',
  textSecondary: 'text.secondary',
  textDisabled: 'text.disabled',
};

export function toSxColor(color: string | undefined): string | undefined {
  if (color === undefined) return undefined;

  return COLOR_PROP_TO_SX[color] ?? color;
}
