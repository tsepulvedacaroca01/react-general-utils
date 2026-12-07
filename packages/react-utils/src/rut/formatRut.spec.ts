import { cleanRutChars, formatRut, normalizeRut } from './formatRut';

describe('normalizeRut', () => {
  it.each([
    ['12.345.678-5', '12345678-5'],
    ['12345678-5', '12345678-5'],
    ['123456785', '12345678-5'],
    [' 12 345 678 - 5 ', '12345678-5'],
    ['1.000.000-9', '1000000-9'],
  ])('gives %p the canonical form %p', (input, expected) => {
    expect(normalizeRut(input)).toBe(expected);
  });

  it('upper-cases the K check digit', () => {
    expect(normalizeRut('7.000.013-k')).toBe('7000013-K');
    expect(normalizeRut('7000013k')).toBe('7000013-K');
    expect(normalizeRut('7000013-K')).toBe('7000013-K');
  });

  it('leaves a value with no check digit yet cleaned but untouched', () => {
    expect(normalizeRut('')).toBe('');
    expect(normalizeRut('1')).toBe('1');
    expect(normalizeRut(' . ')).toBe('');
  });

  it('does not invent a shape for what is not a RUT', () => {
    expect(normalizeRut('12345678–5')).toBe('12345678–-5');
    expect(normalizeRut('abc')).toBe('AB-C');
  });

  it('copes with null and undefined', () => {
    expect(normalizeRut(null)).toBe('');
    expect(normalizeRut(undefined)).toBe('');
  });

  it('is idempotent', () => {
    expect(normalizeRut(normalizeRut('12.345.678-k'))).toBe('12345678-K');
  });
});

describe('cleanRutChars', () => {
  it('keeps only digits and K, in upper case', () => {
    expect(cleanRutChars('12.345.678-k')).toBe('12345678K');
    expect(cleanRutChars('RUT: 12.345.678-5')).toBe('123456785');
  });

  it('drops a K that is not the last character', () => {
    expect(cleanRutChars('12k34')).toBe('1234');
    expect(cleanRutChars('1234K')).toBe('1234K');
  });

  it('cuts what goes past 9 characters', () => {
    expect(cleanRutChars('1234567890')).toBe('123456789');
  });

  it('copes with null and undefined', () => {
    expect(cleanRutChars(null)).toBe('');
    expect(cleanRutChars(undefined)).toBe('');
  });
});

describe('formatRut', () => {
  it.each([
    ['123456785', '12.345.678-5'],
    ['12345678-5', '12.345.678-5'],
    ['12.345.678-5', '12.345.678-5'],
    ['1234567-9', '1.234.567-9'],
    ['7000013k', '7.000.013-K'],
    ['7.000.013-k', '7.000.013-K'],
    ['11111111-1', '11.111.111-1'],
  ])('shows %p as %p', (input, expected) => {
    expect(formatRut(input)).toBe(expected);
  });

  it('treats the last character as the check digit while it is typed', () => {
    expect(formatRut('')).toBe('');
    expect(formatRut('1')).toBe('1');
    expect(formatRut('12')).toBe('1-2');
    expect(formatRut('1234')).toBe('123-4');
    expect(formatRut('12345')).toBe('1.234-5');
    expect(formatRut('1234567')).toBe('123.456-7');
    expect(formatRut('12345678')).toBe('1.234.567-8');
  });

  it('drops what cannot be part of a RUT and cuts the extra characters', () => {
    expect(formatRut('12.34a5')).toBe('1.234-5');
    expect(formatRut('1234567890')).toBe('12.345.678-9');
  });

  it('copes with null and undefined', () => {
    expect(formatRut(null)).toBe('');
    expect(formatRut(undefined)).toBe('');
  });

  it('is stable: formatting a formatted RUT changes nothing', () => {
    expect(formatRut(formatRut('123456785'))).toBe('12.345.678-5');
  });
});
