/**
 * @jest-environment jsdom
 */
import createEmotionCache from './createEmotionCache';

describe('createEmotionCache', () => {
  it('creates a cache using the emotion insertion point meta tag when present', () => {
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'emotion-insertion-point');
    document.head.appendChild(meta);

    const cache = createEmotionCache('app');
    expect(cache.key).toBe('app');

    meta.remove();
  });
});
