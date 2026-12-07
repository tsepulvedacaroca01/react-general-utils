'use client';

import React from 'react';

import type { FetchProgress } from '../download/fetchWithProgress';
import fetchWithProgress, { FileFetchError } from '../download/fetchWithProgress';

export type FileDownloadState =
  | { status: 'loading'; progress: FetchProgress; data: null; error: null }
  | { status: 'ready'; progress: FetchProgress; data: ArrayBuffer; error: null }
  | { status: 'error'; progress: FetchProgress; data: null; error: FileFetchError };

type Result = { url: string; attempt: number } & (
  | { status: 'loading'; progress: FetchProgress }
  | { status: 'ready'; progress: FetchProgress; data: ArrayBuffer }
  | { status: 'error'; progress: FetchProgress; error: FileFetchError }
);

const NO_PROGRESS: FetchProgress = { loaded: 0, total: null };

/**
 * Descarga `url` en memoria con reporte de progreso, cancelando automáticamente al desmontar
 * o cambiar de URL y exponiendo `retry()` tras un error.
 */
export default function useFileDownload(url: string): FileDownloadState & { retry: () => void } {
  const [attempt, setAttempt] = React.useState(0);
  const [result, setResult] = React.useState<Result | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();

    fetchWithProgress(url, {
      signal: controller.signal,
      onProgress: (progress) => {
        if (controller.signal.aborted) return;
        setResult({ url, attempt, status: 'loading', progress });
      },
    })
      .then((data) => {
        if (controller.signal.aborted) return;
        setResult((previous) => ({
          url,
          attempt,
          status: 'ready',
          progress: { loaded: data.byteLength, total: previous?.progress.total ?? data.byteLength },
          data,
        }));
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          url,
          attempt,
          status: 'error',
          progress: NO_PROGRESS,
          error:
            error instanceof FileFetchError
              ? error
              : new FileFetchError('No se pudo descargar el archivo.', null),
        });
      });

    return () => controller.abort();
  }, [url, attempt]);

  const retry = React.useCallback(() => setAttempt((current) => current + 1), []);

  if (!result || result.url !== url || result.attempt !== attempt) {
    return { status: 'loading', progress: NO_PROGRESS, data: null, error: null, retry };
  }

  if (result.status === 'ready') {
    return { status: 'ready', progress: result.progress, data: result.data, error: null, retry };
  }

  if (result.status === 'error') {
    return { status: 'error', progress: result.progress, data: null, error: result.error, retry };
  }

  return { status: 'loading', progress: result.progress, data: null, error: null, retry };
}
