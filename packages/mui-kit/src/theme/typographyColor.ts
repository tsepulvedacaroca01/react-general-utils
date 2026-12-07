/**
 * Traduce la prop `color` de `Typography` a una ruta válida de `sx`.
 * En Material UI v9 `Typography` ya no procesa system props directos; esta utilidad
 * conserva rutas de tema (`text.secondary`), colores CSS y nombres abreviados (`error` -> `error.main`).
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

export default toSxColor;
