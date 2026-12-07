import axios from 'axios';
import { getCookie } from 'cookies-next';

import { refreshAccessToken } from '../auth/sessionRefresh';

const REVOKE_AFTER_MS = 60_000;

export type AuthenticatedPreviewOptions = {
  /** Título temporal de la pestaña mientras se descarga el documento. */
  loadingTitle?: string;
  /** Nombre de la cookie de acceso (por defecto `'access'`). */
  accessCookieName?: string;
  /** Función opcional para renovar el token ante un 401 (por defecto `refreshAccessToken`). */
  refreshToken?: (staleAccess?: string) => Promise<string>;
};

/**
 * Abre un recurso protegido por `Bearer` (PDF, imagen, etc.) en una nueva pestaña del navegador.
 * Abre la pestaña primero mientras la activación del clic es reciente para evitar bloqueadores
 * de pop-ups, reintenta una vez tras renovar la sesión en caso de 401 y libera el Object URL
 * automáticamente después de un minuto.
 */
async function openAuthenticatedPreview(
  url: string,
  options: AuthenticatedPreviewOptions = {},
): Promise<void> {
  const {
    loadingTitle = 'Generando documento…',
    accessCookieName = 'access',
    refreshToken = refreshAccessToken,
  } = options;
  const access = getCookie(accessCookieName) as string | undefined;
  const tab = window.open('', '_blank');
  if (tab) {
    tab.opener = null;
    tab.document.title = loadingTitle;
  }

  let objectUrl: string;
  try {
    const fetchBlob = (token: string | undefined) =>
      axios.get(url, {
        responseType: 'blob',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
    const response = await fetchBlob(access).catch(async (error: unknown) => {
      if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error;

      return fetchBlob(await refreshToken(access));
    });
    const contentType = String(response.headers['content-type'] ?? 'application/octet-stream');
    objectUrl = URL.createObjectURL(new Blob([response.data as BlobPart], { type: contentType }));
  } catch (error) {
    tab?.close();
    throw error;
  }

  if (tab) tab.location.href = objectUrl;
  else window.open(objectUrl, '_blank', 'noopener,noreferrer');

  setTimeout(() => URL.revokeObjectURL(objectUrl), REVOKE_AFTER_MS);
}

export default openAuthenticatedPreview;
