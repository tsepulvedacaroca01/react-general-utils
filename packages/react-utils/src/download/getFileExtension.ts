// Una extensión real es corta y alfanumérica (`pdf`, `docx`, `7z`). Textos tras un punto
// como `Anexo N°1. Bases` o `v1.2 final` forman parte del título y no de un tipo de archivo.
const EXTENSION_PATTERN = /\.([a-z0-9]{1,5})$/i;

/**
 * Devuelve la extensión en minúsculas (sin el punto) de la primera fuente que tenga una, o `''`.
 * Ignora query strings, hashes y directorios previos, de modo que un punto en `v1.2/archivo`
 * no se interpreta como extensión. Pasa primero la URL y el nombre de respaldo después.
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
