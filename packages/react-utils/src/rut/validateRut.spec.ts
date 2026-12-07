import validateRut, { getRutCheckDigit } from './validateRut';

describe('getRutCheckDigit', () => {
  it.each([
    ['12345678', '5'],
    ['11111111', '1'],
    ['1000000', '9'],
    ['9999999', '3'],
    ['99999999', '9'],
    ['10000000', '8'],
    ['76086428', '5'],
  ])('computes %s → %s', (body, digit) => {
    expect(getRutCheckDigit(body)).toBe(digit);
  });

  it.each([
    ['14000000', '0'],
    ['12000000', '4'],
    ['15000000', '9'],
  ])('maps a remainder of 11 to 0 (%s → %s)', (body, digit) => {
    expect(getRutCheckDigit(body)).toBe(digit);
  });

  it.each([
    ['10000013', 'K'],
    ['7000013', 'K'],
  ])('maps a remainder of 10 to K (%s → %s)', (body, digit) => {
    expect(getRutCheckDigit(body)).toBe(digit);
  });
});

describe('validateRut', () => {
  it.each([
    '12345678-5',
    '1000000-9',
    '9999999-3',
    '99999999-9',
    '10000000-8',
    '11111111-1',
    '76086428-5',
    '14000000-0',
    '10000013-K',
    '7000013-K',
  ])('accepts the valid RUT %s', (rut) => {
    expect(validateRut(rut)).toBe(true);
  });

  it.each([
    ['12.345.678-5', 'with dots'],
    ['123456785', 'without hyphen'],
    ['12.345.678 - 5', 'with spaces'],
    [' 12345678-5 ', 'with surrounding spaces'],
    ['12 345 678 5', 'with spaces only'],
    ['7.000.013-k', 'with a lower case k'],
    ['7000013k', 'with k and no hyphen'],
    ['14.000.000-0', 'with a 0 digit'],
  ])('accepts %p (%s)', (rut) => {
    expect(validateRut(rut)).toBe(true);
  });

  it.each(['12345678-9', '12345678-0', '12345678-K', '11111111-2', '10000013-0', '14000000-K', '7000013-1'])(
    'rejects the wrong check digit in %s',
    (rut) => {
      expect(validateRut(rut)).toBe(false);
    },
  );

  it.each([
    ['', 'empty'],
    ['   ', 'blank'],
    ['-', 'only a hyphen'],
    ['5', 'one character'],
    ['1-9', 'a 1 digit body'],
    ['999999-3', 'a 6 digit body'],
    ['123456789-5', 'a 9 digit body'],
    ['0000001-9', 'a body with leading zeros'],
    ['01234567-4', 'a leading zero in 8 digits'],
    ['-5', 'no body'],
    ['12345678-55', 'two check digits'],
    ['12345678-KK', 'two K'],
    ['abc-5', 'letters'],
    ['abcdefgh-5', 'a letter body'],
    ['12.345.678-5x', 'trailing garbage'],
    ['x12.345.678-5', 'leading garbage'],
    ['12/345/678-5', 'other separators'],
    ['12345678–5', 'an en dash'],
    ['1234K678-5', 'a K inside the body'],
    ['12345678-5-5', 'two hyphens'],
  ])('rejects %p (%s)', (rut) => {
    expect(validateRut(rut)).toBe(false);
  });

  it('rejects null and undefined', () => {
    expect(validateRut(null)).toBe(false);
    expect(validateRut(undefined)).toBe(false);
  });
});
