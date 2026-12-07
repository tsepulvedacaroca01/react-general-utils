import findTextMatches, { highlightAsHtml } from './findTextMatches';

describe('findTextMatches', () => {
  it('returns [start, end) ranges in the original text', () => {
    expect(findTextMatches('Documentos técnicos', 'documentos')).toEqual([[0, 10]]);
  });

  it('ignores case and accents in both directions', () => {
    expect(findTextMatches('Cañería de Ñuñoa', 'caneria')).toEqual([[0, 7]]);
    expect(findTextMatches('caneria', 'CAÑERÍA')).toEqual([[0, 7]]);
  });

  it('finds every occurrence without overlaps', () => {
    expect(findTextMatches('ana banana', 'ana')).toEqual([
      [0, 3],
      [5, 8],
    ]);
    expect(findTextMatches('aaaa', 'aa')).toEqual([
      [0, 2],
      [2, 4],
    ]);
  });

  it('keeps the ranges aligned to the original when folding changes length', () => {
    expect(findTextMatches('Cafe\u0301s calientes', 'cafes')).toEqual([[0, 6]]);
  });

  it('trims the query', () => {
    expect(findTextMatches('consulta pública', '  pública ')).toEqual([[9, 16]]);
  });

  it('matches nothing for an empty or blank query', () => {
    expect(findTextMatches('texto', '')).toEqual([]);
    expect(findTextMatches('texto', '   ')).toEqual([]);
  });

  it('returns [] when the text does not contain the query', () => {
    expect(findTextMatches('texto', 'xyz')).toEqual([]);
    expect(findTextMatches('', 'texto')).toEqual([]);
  });
});

describe('highlightAsHtml', () => {
  it('wraps each match in <mark>, keeping the original casing', () => {
    expect(highlightAsHtml('Notas y notas', 'notas')).toBe('<mark>Notas</mark> y <mark>notas</mark>');
  });

  it('returns the text untouched when nothing matches', () => {
    expect(highlightAsHtml('texto', 'xyz')).toBe('texto');
  });

  it('escapes HTML in and around the matches', () => {
    expect(highlightAsHtml('<b>"a" & b</b>', 'a')).toBe('&lt;b&gt;&quot;<mark>a</mark>&quot; &amp; b&lt;/b&gt;');
    expect(highlightAsHtml('x <script> y', 'script')).toBe('x &lt;<mark>script</mark>&gt; y');
  });
});
