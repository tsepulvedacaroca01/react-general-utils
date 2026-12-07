import isValidSlug from './isValidSlug';

describe('isValidSlug', () => {
  it.each(['acme', 'acme-spa', 'proyecto-2026', '2026', 'a1-b2-c3'])('accepts %s', (slug) => {
    expect(isValidSlug(slug)).toBe(true);
  });

  it.each(['', 'Acme', 'acme spa', 'acme_spa', '-acme', 'acme-', 'acme--spa', 'ñandú', 'acme/spa'])(
    'rejects %p',
    (slug) => {
      expect(isValidSlug(slug)).toBe(false);
    },
  );

  it('gives the same answer every time it is asked about the same slug', () => {
    expect(isValidSlug('acme')).toBe(true);
    expect(isValidSlug('acme')).toBe(true);
  });
});
