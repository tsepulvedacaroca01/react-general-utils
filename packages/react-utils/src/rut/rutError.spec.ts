import { RUT_INVALID_MESSAGE, RUT_REQUIRED_MESSAGE, rutErrorMessage } from './rutError';

describe('rutErrorMessage', () => {
  it('is empty for a valid RUT in any typing style', () => {
    expect(rutErrorMessage('12.345.678-5')).toBe('');
    expect(rutErrorMessage('12345678-5')).toBe('');
    expect(rutErrorMessage('7.000.013-k')).toBe('');
  });

  it('asks for the RUT when it is empty and required', () => {
    expect(rutErrorMessage('')).toBe(RUT_REQUIRED_MESSAGE);
    expect(rutErrorMessage('  ')).toBe(RUT_REQUIRED_MESSAGE);
    expect(rutErrorMessage(null)).toBe(RUT_REQUIRED_MESSAGE);
    expect(rutErrorMessage(undefined)).toBe(RUT_REQUIRED_MESSAGE);
  });

  it('lets an optional RUT be empty', () => {
    expect(rutErrorMessage('', { required: false })).toBe('');
    expect(rutErrorMessage(undefined, { required: false })).toBe('');
  });

  it('says the RUT is not valid for a wrong check digit or shape, required or not', () => {
    expect(rutErrorMessage('12.345.678-9')).toBe(RUT_INVALID_MESSAGE);
    expect(rutErrorMessage('123', { required: false })).toBe(RUT_INVALID_MESSAGE);
    expect(RUT_INVALID_MESSAGE).toContain('El RUT no es válido');
  });
});
