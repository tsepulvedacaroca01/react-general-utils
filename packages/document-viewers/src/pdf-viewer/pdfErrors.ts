import type { FileIssue } from '../document-viewer/fileIssues';
import { describeFileIssue, getFileIssueFromStatus } from '../document-viewer/fileIssues';

type PdfErrorShape = { name?: string; status?: number };

/**
 * Clasifica el problema a nivel de archivo detrás de un error de pdf.js, o `null` cuando
 * el fallo proviene del contenido PDF (contraseña o corrupción).
 */
export function getPdfFileIssue(error: unknown): FileIssue | null {
  const { name, status } = (error ?? {}) as PdfErrorShape;

  if (name === 'MissingPDFException') return 'missing';
  if (status !== undefined) return getFileIssueFromStatus(status);

  return null;
}

/** Devuelve un mensaje comprensible en español para fallos de carga de pdf.js. */
export default function describePdfError(
  error: unknown,
  customMessages?: Partial<Record<FileIssue, string>>,
): string {
  const { name } = (error ?? {}) as PdfErrorShape;

  if (name === 'PasswordException') {
    return 'El PDF está protegido con contraseña, así que no se puede previsualizar. Descárgalo para abrirlo en tu equipo.';
  }

  if (name === 'InvalidPDFException') {
    return 'El archivo no es un PDF válido o está dañado.';
  }

  const issue = getPdfFileIssue(error);

  if (issue && issue !== 'offline') return describeFileIssue(issue, customMessages);

  return 'Ocurrió un problema al leer el PDF. Reintenta, o descárgalo para verlo en tu equipo.';
}
