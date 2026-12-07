import getFileExtension from './getFileExtension';

describe('getFileExtension', () => {
  it('extracts lowercase extensions ignoring query string, hash, and folder dots', () => {
    expect(getFileExtension('https://cdn.example.com/v1.2/Documento.PDF?sig=abc#page=2')).toBe('pdf');
    expect(getFileExtension('https://cdn.example.com/v1.2/archivo', 'resumen.docx')).toBe('docx');
    expect(getFileExtension('Anexo N°1. Bases', 'informe.7z')).toBe('7z');
  });

  it('returns empty string when no source has a valid extension', () => {
    expect(getFileExtension(null, undefined, 'v1.2 final', '/path/without-ext')).toBe('');
  });
});
