const EXTENSION_PATTERN = /\.([a-z0-9]{1,5})$/i;

/**
 * Devuelve la extensión en minúsculas (sin punto) de la primera fuente que contenga una, o `''`.
 * Ignora query string, hash y puntos en segmentos de directorio previos al nombre de archivo.
 */
export default function getFileExtension(
  ...sources: Array<string | null | undefined>
): string {
  for (const source of sources) {
    const path = (source ?? '').split(/[?#]/)[0];
    const lastSegment = path.slice(path.lastIndexOf('/') + 1);
    const match = EXTENSION_PATTERN.exec(lastSegment);

    if (match) return match[1].toLowerCase();
  }

  return '';
}
