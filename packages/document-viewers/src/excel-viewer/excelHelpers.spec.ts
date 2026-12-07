import { decodeTextBuffer } from '../text-viewer/_TextViewerImpl';
import { describeExcelParseError } from './_ExcelViewerImpl';
import { columnLetter } from './SheetTable';

describe('columnLetter', () => {
  it('convierte índices 0-based a letras estilo hoja de cálculo', () => {
    expect(columnLetter(0)).toBe('A');
    expect(columnLetter(25)).toBe('Z');
    expect(columnLetter(26)).toBe('AA');
    expect(columnLetter(27)).toBe('AB');
    expect(columnLetter(51)).toBe('AZ');
    expect(columnLetter(52)).toBe('BA');
  });
});

describe('describeExcelParseError', () => {
  it('distingue archivos protegidos con contraseña de errores de formato', () => {
    expect(describeExcelParseError(new Error('File is password-protected'))).toContain(
      'contraseña',
    );
    expect(describeExcelParseError(new Error('Unsupported file'))).toContain('formato no compatible');
  });
});

describe('decodeTextBuffer', () => {
  it('decodifica UTF-8 y recurre a Latin-1 ante bytes inválidos en UTF-8', () => {
    const utf8 = new TextEncoder().encode('Resolución N° 12').buffer;
    expect(decodeTextBuffer(utf8)).toBe('Resolución N° 12');

    // "ñ" en Latin-1 (0xF1), inválido como secuencia UTF-8 aislada
    const latin1 = new Uint8Array([0x61, 0xf1, 0x6f]).buffer;
    expect(decodeTextBuffer(latin1)).toBe('año');
  });
});
