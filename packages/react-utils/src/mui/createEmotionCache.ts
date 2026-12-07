import createCache from '@emotion/cache';

/**
 * Crea una caché de Emotion usando `<meta name="emotion-insertion-point">` cuando existe en el
 * navegador, asegurando que los estilos de MUI se inyecten primero y puedan sobreescribirse.
 */
export default function createEmotionCache(key = 'css') {
  let insertionPoint: HTMLMetaElement | undefined;

  if (typeof document !== 'undefined') {
    const emotionInsertionPoint = document.querySelector<HTMLMetaElement>(
      'meta[name="emotion-insertion-point"]',
    );
    insertionPoint = emotionInsertionPoint ?? undefined;
  }

  return createCache({ key, insertionPoint });
}
