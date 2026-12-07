import type { IgnorableError } from './types';

export type { IgnorableError } from './types';

const NOISE_MESSAGES: RegExp[] = [
  /^ResizeObserver loop (limit exceeded|completed with undelivered notifications)/i,
  /\[error-reporting\]/i,
];

const EXTENSION_FRAME = /(?:chrome|moz|safari-web)-extension:\/\//i;

/** Descarta ruido conocido del navegador, cancelaciones esperadas y errores de extensiones. */
export function shouldIgnoreError({ name = '', message = '', stack = '', filename = '' }: IgnorableError): boolean {
  if (name === 'AbortError' || name === 'CanceledError') return true;

  if (NOISE_MESSAGES.some((pattern) => pattern.test(message))) return true;

  if (/^Script error\.?$/i.test(message.trim()) && !stack) return true;

  return EXTENSION_FRAME.test(stack) || EXTENSION_FRAME.test(filename);
}
