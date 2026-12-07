import createCache from '@emotion/cache';

/**
 * Crea una instancia de caché de Emotion compatible con SSR.
 * En el navegador busca `<meta name="emotion-insertion-point">` para insertar estilos MUI
 * antes que hojas personalizadas.
 */
export default function createEmotionCache(key = 'css') {
  let insertionPoint: HTMLElement | undefined;

  if (typeof document !== 'undefined') {
    const emotionInsertionPoint = document.querySelector<HTMLMetaElement>(
      'meta[name="emotion-insertion-point"]',
    );
    insertionPoint = emotionInsertionPoint ?? undefined;
  }

  return createCache({ key, insertionPoint });
}
