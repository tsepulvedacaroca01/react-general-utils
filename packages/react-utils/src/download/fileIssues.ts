/**
 * Vocabulario unificado y mensajes en español para describir por qué un archivo almacenado
 * no pudo abrirse o descargarse, compartido entre visores de documentos y descargas.
 */
export type FileIssue = 'missing' | 'forbidden' | 'offline' | 'unavailable' | 'unreadable';

export const FILE_ISSUE_MESSAGES: Record<FileIssue, string> = {
  missing: 'El archivo ya no está disponible o fue eliminado.',
  forbidden: 'No tienes acceso a este archivo o su enlace expiró. Vuelve a abrir el documento.',
  offline: 'No hay conexión con el servidor de archivos. Revisa tu conexión y reintenta.',
  unavailable: 'No pudimos acceder al archivo por un problema temporal. Reintenta en unos minutos.',
  unreadable:
    'El documento está dañado o protegido con contraseña, así que no se pudo leer. Descárgalo para abrirlo en tu equipo.',
};

/** Clasifica la causa del fallo a partir del estado HTTP recibido (o `null` si no hubo respuesta). */
export function getFileIssueFromStatus(status: number | null | undefined): FileIssue {
  if (status === 404 || status === 410) return 'missing';
  if (status === 401 || status === 403) return 'forbidden';
  if (status === null || status === undefined) return 'offline';

  return 'unavailable';
}

const ISSUE_BY_ERROR_CODE: Record<string, FileIssue> = {
  file_missing: 'missing',
  file_unavailable: 'unavailable',
  unreadable: 'unreadable',
};

/** Clasifica un código de error de backend asociado al archivo, o `null` si no corresponde a un fallo del archivo. */
export function getFileIssueFromErrorCode(code: string | null | undefined): FileIssue | null {
  return (code && ISSUE_BY_ERROR_CODE[code]) || null;
}

/** Devuelve el mensaje legible en español correspondiente al `FileIssue` (permite sobreescribir textos por instancia). */
export function describeFileIssue(
  issue: FileIssue,
  overrides?: Partial<Record<FileIssue, string>>,
): string {
  return overrides?.[issue] ?? FILE_ISSUE_MESSAGES[issue];
}

/** Un archivo inexistente (`missing`) no tiene sentido reintentarlo ni descargarlo. */
export function isFileIssueRecoverable(issue: FileIssue): boolean {
  return issue !== 'missing';
}
