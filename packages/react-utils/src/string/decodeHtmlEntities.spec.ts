import decodeHtmlEntities from './decodeHtmlEntities';

describe('decodeHtmlEntities (server-side fallback)', () => {
  it('decodes common HTML entities', () => {
    expect(decodeHtmlEntities('Documentos &amp; anexos &lt;2026&gt; &quot;final&quot; &#39;ok&#39;')).toBe(
      'Documentos & anexos <2026> "final" \'ok\'',
    );
  });

  it('turns a non-breaking space entity into a space', () => {
    expect(decodeHtmlEntities('a&nbsp;b')).toBe('a b');
  });

  it('leaves plain text alone', () => {
    expect(decodeHtmlEntities('Cañería de Ñuñoa')).toBe('Cañería de Ñuñoa');
  });

  it.each([null, undefined, ''])('returns an empty string for %p', (value) => {
    expect(decodeHtmlEntities(value)).toBe('');
  });
});
