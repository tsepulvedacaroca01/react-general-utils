import fileDownload from 'js-file-download';

/**
 * Guarda un `Blob` ya disponible en memoria como descarga de archivo en el navegador
 * con el nombre `filename`.
 */
export default function saveBlob(blob: Blob, filename: string, mimeType?: string): void {
  fileDownload(blob, filename, mimeType);
}
