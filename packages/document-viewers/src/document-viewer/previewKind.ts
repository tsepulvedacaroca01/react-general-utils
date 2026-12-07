import getFileExtension from './getFileExtension';
import type { ViewerKind } from './viewerKinds';

export const EXCEL_EXTENSIONS = ['xlsx', 'xls', 'csv'] as const;
export const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'] as const;
export const TEXT_EXTENSIONS = ['txt', 'log', 'md', 'json', 'xml'] as const;

/**
 * Determina el tipo de visor compatible a partir de una URL y/o nombre de archivo,
 * o `null` si el formato no tiene visor integrado.
 */
export default function getPreviewKind(
  ...sources: Array<string | null | undefined>
): ViewerKind | null {
  const ext = getFileExtension(...sources);
  if (ext === 'pdf') return 'pdf';
  if (ext === 'docx') return 'docx';
  if ((EXCEL_EXTENSIONS as readonly string[]).includes(ext)) return 'excel';
  if ((IMAGE_EXTENSIONS as readonly string[]).includes(ext)) return 'image';
  if ((TEXT_EXTENSIONS as readonly string[]).includes(ext)) return 'text';
  return null;
}
