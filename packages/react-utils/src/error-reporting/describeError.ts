import type { ErrorParts } from './types';

export type { ErrorParts } from './types';

/** Extrae `name`, `message` y `stack` de cualquier valor lanzado/rechazado sin lanzar excepciones. */
export function describeError(error: unknown): ErrorParts {
  try {
    if (error instanceof Error) {
      return { name: error.name || 'Error', message: error.message || '', stack: error.stack || '' };
    }

    if (typeof error === 'string') return { name: 'Error', message: error, stack: '' };

    if (error && typeof error === 'object') {
      const { name, message, stack } = error as { name?: unknown; message?: unknown; stack?: unknown };

      if (typeof message === 'string' || typeof name === 'string') {
        return {
          name: typeof name === 'string' && name ? name : 'Error',
          message: typeof message === 'string' ? message : '',
          stack: typeof stack === 'string' ? stack : '',
        };
      }

      // Ante un objeto plano solo se reportan las claves, nunca los valores crudos.
      const keys = Object.keys(error).slice(0, 10).join(', ');

      return { name: 'NonError', message: `Non-error thrown (keys: ${keys})`, stack: '' };
    }

    return { name: 'NonError', message: `Non-error thrown: ${String(error)}`, stack: '' };
  } catch {
    return { name: 'Error', message: '', stack: '' };
  }
}
