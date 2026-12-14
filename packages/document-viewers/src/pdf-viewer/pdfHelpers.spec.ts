import type { PDFDocumentProxy } from 'pdfjs-dist';

import describePdfError, { getPdfFileIssue } from './pdfErrors';
import { loadOutline, resolveOutlinePage } from './pdfOutlineUtils';
import { locateOccurrence } from './usePdfSearch';

describe('pdfErrors', () => {
  it('clasifica errores de pdf.js y entrega mensajes accionables', () => {
    expect(getPdfFileIssue({ name: 'MissingPDFException' })).toBe('missing');
    expect(getPdfFileIssue({ status: 403 })).toBe('forbidden');
    expect(getPdfFileIssue({ name: 'PasswordException' })).toBeNull();

    expect(describePdfError({ name: 'PasswordException' })).toContain('contraseña');
    expect(describePdfError({ name: 'InvalidPDFException' })).toContain('dañado');
    expect(describePdfError({ name: 'MissingPDFException' })).toContain('ya no está disponible');
    expect(
      describePdfError({ name: 'MissingPDFException' }, { missing: 'Eliminado por vencimiento.' }),
    ).toBe('Eliminado por vencimiento.');
    expect(describePdfError(new Error('unknown'))).toContain('Ocurrió un problema');
  });
});

describe('locateOccurrence', () => {
  const pages = [
    { page: 2, count: 3 },
    { page: 5, count: 2 },
    { page: 9, count: 1 },
  ];

  it('encuentra la página e índice interno exacto para cada ocurrencia', () => {
    expect(locateOccurrence(pages, 0)).toEqual({ page: 2, indexInPage: 0 });
    expect(locateOccurrence(pages, 2)).toEqual({ page: 2, indexInPage: 2 });
    expect(locateOccurrence(pages, 3)).toEqual({ page: 5, indexInPage: 0 });
    expect(locateOccurrence(pages, 5)).toEqual({ page: 9, indexInPage: 0 });
    expect(locateOccurrence(pages, 6)).toBeNull();
    expect(locateOccurrence(pages, -1)).toBeNull();
  });
});

describe('pdfOutline', () => {
  it('aplana entradas de índice respetando niveles y resuelve páginas', async () => {
    const mockPdf = {
      getOutline: jest.fn().mockResolvedValue([
        {
          title: ' Capítulo 1 ',
          dest: [0],
          items: [{ title: 'Sección 1.1', dest: 'sec-1-1' }],
        },
      ]),
      getDestination: jest.fn().mockResolvedValue([{ num: 12, gen: 0 }]),
      getPageIndex: jest.fn().mockResolvedValue(4),
    } as unknown as PDFDocumentProxy;

    const entries = await loadOutline(mockPdf);
    expect(entries).toEqual([
      { title: 'Capítulo 1', level: 1, dest: [0] },
      { title: 'Sección 1.1', level: 2, dest: 'sec-1-1' },
    ]);

    expect(await resolveOutlinePage(mockPdf, [0])).toBe(1);
    expect(await resolveOutlinePage(mockPdf, 'sec-1-1')).toBe(5);
    expect(await resolveOutlinePage(mockPdf, null)).toBeNull();
  });
});
