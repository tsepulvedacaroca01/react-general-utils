import axios, { isAxiosError } from 'axios';
import { getCookie } from 'cookies-next';
import fileDownload from 'js-file-download';

import type { FileIssue } from './fileIssues';
import { describeFileIssue, getFileIssueFromStatus } from './fileIssues';
import getFileExtension from './getFileExtension';

function withUrlExtension(filename: string, url: string): string {
  const ext = getFileExtension(url);
  if (!ext || filename.toLowerCase().endsWith(`.${ext}`)) return filename;
  return `${filename}.${ext}`;
}

/**
 * Descarga `url` como `filename` adjuntando el token `Bearer` de la cookie `access` si existe.
 * Si la descarga falla, entrega el motivo legible en español a `onError` (o lo registra en consola).
 */
function handleDownload(
  url: string,
  filename: string,
  onError?: (message: string) => void,
  fileIssueMessages?: Partial<Record<FileIssue, string>>,
): void {
  const access = getCookie('access');

  axios
    .get(url, {
      responseType: 'blob',
      headers: access ? { Authorization: `Bearer ${access}` } : undefined,
    })
    .then((res) => fileDownload(res.data, withUrlExtension(filename, url)))
    .catch((error) => {
      if (onError) {
        const status = isAxiosError(error) ? (error.response?.status ?? null) : null;
        onError(describeFileIssue(getFileIssueFromStatus(status), fileIssueMessages));
        return;
      }

      console.error('File download failed', error);
    });
}

export default handleDownload;
