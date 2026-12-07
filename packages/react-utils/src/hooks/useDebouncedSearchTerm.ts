'use client';

import { useDebounce } from 'use-debounce';

const WORD_DELAY_MS = 300;
const PHRASE_DELAY_MS = 600;
const MIN_LENGTH = 2;

/** Pausa recomendada antes de lanzar una búsqueda: mayor para frases que para una palabra o código. */
export function searchDelayMs(text: string): number {
  return /\s/.test(text.trim()) ? PHRASE_DELAY_MS : WORD_DELAY_MS;
}

/** Normaliza el término de búsqueda: recorta espacios y descarta cadenas menores a `MIN_LENGTH`. */
export function toSearchTerm(text: string): string {
  return text.trim().length >= MIN_LENGTH ? text.trim() : '';
}

/**
 * Devuelve el término de búsqueda normalizado y con debounce adaptativo (300 ms para una palabra,
 * 600 ms para frases). Vaciar el input aplica de inmediato; `flush` compromete el texto pendiente.
 */
function useDebouncedSearchTerm(value: string): { term: string; flush: () => void } {
  const typed = toSearchTerm(value);
  const [debounced, { flush }] = useDebounce(typed, searchDelayMs(typed));

  return { term: typed === '' ? '' : debounced, flush };
}

export default useDebouncedSearchTerm;
