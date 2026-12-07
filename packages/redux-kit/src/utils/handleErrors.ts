import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

const NON_MESSAGE_KEYS = new Set(['code', 'error_code']);

function extractFirstFieldErrorMessage(data: unknown): string | null {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;

  const message = Object.entries(data as Record<string, unknown>)
    .filter(([key]) => !NON_MESSAGE_KEYS.has(key))
    .flatMap(([, value]) => (Array.isArray(value) ? (value as unknown[]).flat(Infinity) : [value]))
    .find((value): value is string => typeof value === 'string' && value.trim() !== '');

  return message ?? null;
}

export type MutationErrorMessages = {
  forbidden?: string;
  validationFallback?: string;
  generic?: string;
};

const DEFAULT_MESSAGES: Required<MutationErrorMessages> = {
  forbidden: 'No tienes permiso para hacer esto.',
  validationFallback: 'Revisa los datos e inténtalo de nuevo.',
  generic: 'No se pudo completar la acción. Inténtalo de nuevo; si sigue fallando, avisa a soporte.',
};

/**
 * Narrowing para errores de RTK Query (`FetchBaseQueryError`).
 */
export function isFetchBaseQueryError(
  error: unknown,
): error is FetchBaseQueryError & { data?: Record<string, unknown> } {
  return typeof error === 'object' && error !== null && 'status' in error;
}

/**
 * Narrowing para objetos que exponen una propiedad `message` de tipo string.
 */
export function isErrorWithMessage(error: unknown): error is { message: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message?: unknown }).message === 'string'
  );
}

/**
 * Devuelve `error.data.detail` cuando es una cadena no vacía, o `fallback` en caso contrario.
 */
export function getErrorDetail(error: unknown, fallback: string): string {
  if (isFetchBaseQueryError(error)) {
    const detail = error.data?.detail;
    if (typeof detail === 'string' && detail.trim()) return detail;
  }

  return fallback;
}

/**
 * Convierte un error de mutación RTK Query en un mensaje accionable para la persona usuaria.
 * Prioriza `__all__`, luego `detail`, luego mensajes específicos para 403 y 400 (primer error de campo),
 * y por último un mensaje genérico de reintento.
 */
export function getMutationErrorMessage(
  error: unknown,
  messages?: MutationErrorMessages,
): string {
  const copy = { ...DEFAULT_MESSAGES, ...messages };

  if (!isFetchBaseQueryError(error)) return copy.generic;

  const all = error.data?.__all__;
  const allText = Array.isArray(all) ? all.join(' ') : all;
  if (typeof allText === 'string' && allText.trim()) return allText;

  const detail = error.data?.detail;
  if (typeof detail === 'string' && detail.trim()) return detail;

  if (error.status === 403) return copy.forbidden;

  if (error.status === 400) {
    const fieldMessage = extractFirstFieldErrorMessage(error.data);
    return fieldMessage ?? copy.validationFallback;
  }

  return copy.generic;
}
