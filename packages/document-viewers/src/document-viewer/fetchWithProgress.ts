export type FetchProgress = {
  /** Bytes recibidos hasta el momento. */
  loaded: number;
  /** Tamaño anunciado por `Content-Length`, o `null` si no fue informado. */
  total: number | null;
};

export class FileFetchError extends Error {
  /** Código de estado HTTP, o `null` ante fallo de red. */
  readonly status: number | null;

  constructor(message: string, status: number | null) {
    super(message);
    this.name = 'FileFetchError';
    this.status = status;
  }
}

const PROGRESS_INTERVAL_MS = 100;

/**
 * Descarga un archivo en memoria reportando progreso periódicamente (para barras de progreso reales).
 * Lanza `FileFetchError` con el código HTTP cuando falla.
 */
export default async function fetchWithProgress(
  url: string,
  {
    signal,
    onProgress,
  }: { signal?: AbortSignal; onProgress?: (progress: FetchProgress) => void } = {},
): Promise<ArrayBuffer> {
  let response: Response;

  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new FileFetchError('No se pudo conectar para descargar el archivo.', null);
  }

  if (!response.ok) {
    throw new FileFetchError(`El servidor respondió ${response.status}.`, response.status);
  }

  const headerTotal = Number(response.headers.get('Content-Length'));
  const total = Number.isFinite(headerTotal) && headerTotal > 0 ? headerTotal : null;

  if (!response.body) {
    const buffer = await response.arrayBuffer();
    onProgress?.({ loaded: buffer.byteLength, total: buffer.byteLength });
    return buffer;
  }

  const reader = response.body.getReader();
  const parts: Uint8Array[] = [];
  let loaded = 0;
  let lastReport = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;

    parts.push(value);
    loaded += value.byteLength;

    const now = Date.now();
    if (onProgress && now - lastReport >= PROGRESS_INTERVAL_MS) {
      lastReport = now;
      onProgress({ loaded, total });
    }
  }

  onProgress?.({ loaded, total: total ?? loaded });

  const result = new Uint8Array(loaded);
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.byteLength;
  }

  return result.buffer;
}
