/**
 * Clasificación genérica de errores de disponibilidad o lectura de un archivo en el visor.
 */
export type FileIssue = 'missing' | 'forbidden' | 'offline' | 'unavailable' | 'unreadable';

export const FILE_ISSUE_MESSAGES: Record<FileIssue, string> = {
  missing:
    'El archivo ya no está disponible o fue eliminado del servidor. Verifica si existe una versión actualizada.',
  forbidden: 'No tienes acceso a este archivo o su enlace expiró. Vuelve a abrir el documento.',
  offline: 'No hay conexión con el servidor de archivos. Revisa tu conexión y reintenta.',
  unavailable:
    'No pudimos acceder al archivo por un problema temporal. Reintenta en unos minutos.',
  unreadable:
    'El documento está dañado o protegido con contraseña, así que no se pudo leer. Descárgalo para abrirlo en tu equipo.',
};

/** Clasifica un código HTTP (o `null` ante fallo de red) en un `FileIssue`. */
export function getFileIssueFromStatus(status: number | null | undefined): FileIssue {
  if (status === 404 || status === 410) return 'missing';
  if (status === 401 || status === 403) return 'forbidden';
  if (status === null || status === undefined) return 'offline';

  return 'unavailable';
}

export function describeFileIssue(
  issue: FileIssue,
  customMessages?: Partial<Record<FileIssue, string>>,
): string {
  return customMessages?.[issue] ?? FILE_ISSUE_MESSAGES[issue];
}

/** Un archivo inexistente (`missing`) no se ofrece para descarga directa. */
export function isFileIssueRecoverable(issue: FileIssue): boolean {
  return issue !== 'missing';
}
