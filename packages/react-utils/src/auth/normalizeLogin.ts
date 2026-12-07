/**
 * Forma canónica de un identificador de inicio de sesión (correo/usuario): sin espacios
 * en blanco y en minúsculas. No elimina `+tag` ni puntos de correo para preservar buzones
 * distintos.
 */
export default function normalizeLogin(value: string): string {
  return value.replace(/\s/g, '').toLowerCase();
}
