import createCache from '@emotion/cache';

export interface CreateEmotionCacheOptions {
  /** Prefijo para clases generadas por Emotion (por defecto `'css'`). */
  key?: string;
  /**
   * Activa el modo compat (`cache.compat = true`) para unificar etiquetas `<style data-emotion>`
   * en `<head>` durante SSR con React 19 y Turbopack + MUI v9.
   */
  compat?: boolean;
}

/**
 * Crea una instancia de caché de Emotion compatible con SSR.
 * En el navegador busca `<meta name="emotion-insertion-point">` para insertar estilos MUI
 * antes que hojas personalizadas.
 */
export default function createEmotionCache(options: string | CreateEmotionCacheOptions = 'css') {
  const { key = 'css', compat = false } = typeof options === 'string' ? { key: options } : options;
  let insertionPoint: HTMLElement | undefined;

  if (typeof document !== 'undefined') {
    const emotionInsertionPoint = document.querySelector<HTMLMetaElement>(
      'meta[name="emotion-insertion-point"]',
    );
    insertionPoint = emotionInsertionPoint ?? undefined;
  }

  const cache = createCache({ key, insertionPoint });
  if (compat) {
    cache.compat = true;
  }

  return cache;
}
