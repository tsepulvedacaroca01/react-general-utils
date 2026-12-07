import getFileExtension from './getFileExtension';
import getPreviewKind from './previewKind';

describe('getFileExtension', () => {
  it('extrae la extensión en minúsculas ignorando query string y hash', () => {
    expect(getFileExtension('https://cdn.example.com/files/contrato.PDF?token=abc#page=2')).toBe(
      'pdf',
    );
    expect(getFileExtension('/bucket/v1.2/archivo_sin_extension', 'Planilla.XLSX')).toBe('xlsx');
  });

  it('ignora puntos en nombres que no corresponden a extensiones válidas', () => {
    expect(getFileExtension('Anexo N°1. Bases Técnicas')).toBe('');
    expect(getFileExtension('v1.2/documento')).toBe('');
    expect(getFileExtension(null, undefined, '')).toBe('');
  });
});

describe('getPreviewKind', () => {
  it('enruta cada formato soportado al visor correspondiente', () => {
    expect(getPreviewKind('https://cdn.example.com/doc.pdf')).toBe('pdf');
    expect(getPreviewKind('https://cdn.example.com/spec.docx?sig=1')).toBe('docx');
    expect(getPreviewKind('datos.xlsx')).toBe('excel');
    expect(getPreviewKind('datos.xls')).toBe('excel');
    expect(getPreviewKind('export.csv')).toBe('excel');
    expect(getPreviewKind('foto.PNG')).toBe('image');
    expect(getPreviewKind('banner.webp')).toBe('image');
    expect(getPreviewKind('vector.svg')).toBe('image');
    expect(getPreviewKind('registro.log')).toBe('text');
    expect(getPreviewKind('config.json')).toBe('text');
    expect(getPreviewKind('nota.md')).toBe('text');
  });

  it('usa el nombre de archivo como respaldo cuando la URL no tiene extensión', () => {
    expect(getPreviewKind('https://cdn.example.com/download/42', 'Manual de uso.pdf')).toBe('pdf');
  });

  it('devuelve null para formatos no soportados', () => {
    expect(getPreviewKind('archivo.zip')).toBeNull();
    expect(getPreviewKind('video.mp4')).toBeNull();
    expect(getPreviewKind('documento.doc')).toBeNull();
    expect(getPreviewKind(null, undefined)).toBeNull();
  });
});
