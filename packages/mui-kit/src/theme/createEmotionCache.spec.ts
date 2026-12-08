import createEmotionCache from './createEmotionCache';

describe('createEmotionCache', () => {
  it('acepta clave por string manteniendo compatibilidad con la firma previa', () => {
    const cache = createEmotionCache('mui');
    expect(cache.key).toBe('mui');
    expect(cache.compat).toBeUndefined();
  });

  it('usa clave css por defecto cuando no recibe argumentos', () => {
    const cache = createEmotionCache();
    expect(cache.key).toBe('css');
    expect(cache.compat).toBeUndefined();
  });

  it('habilita cache.compat en modo SSR cuando compat es true', () => {
    const cache = createEmotionCache({ key: 'mui', compat: true });
    expect(cache.key).toBe('mui');
    expect(cache.compat).toBe(true);
  });
});
