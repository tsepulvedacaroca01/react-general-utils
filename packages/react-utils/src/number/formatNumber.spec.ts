import formatNumber, { formatDecimal } from './formatNumber';

describe('formatNumber', () => {
  it('groups thousands with a dot, even for 4 digits', () => {
    expect(formatNumber(1946)).toBe('1.946');
    expect(formatNumber(1234567)).toBe('1.234.567');
  });

  it('uses a comma for decimals, up to 3 by default', () => {
    expect(formatNumber(1946.456)).toBe('1.946,456');
    expect(formatNumber(1.23456)).toBe('1,235');
  });

  it('honours the maximum of fraction digits and drops trailing zeros', () => {
    expect(formatNumber(12.5, 0)).toBe('13');
    expect(formatNumber(12.5, 2)).toBe('12,5');
    expect(formatNumber(12, 2)).toBe('12');
  });

  it('formats negatives and zero', () => {
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(-1500)).toBe('-1.500');
  });

  it('accepts a numeric string', () => {
    expect(formatNumber('2500')).toBe('2.500');
  });

  it.each([null, undefined, '', 'abc', NaN, Infinity])('prints a dash for %p instead of NaN', (value) => {
    expect(formatNumber(value as number)).toBe('—');
  });
});

describe('formatDecimal', () => {
  it('always prints the requested decimals', () => {
    expect(formatDecimal(12.5, 2)).toBe('12,50');
    expect(formatDecimal(12, 1)).toBe('12,0');
    expect(formatDecimal(1946.4, 1)).toBe('1.946,4');
  });

  it('rounds to the requested decimals', () => {
    expect(formatDecimal(0.456, 2)).toBe('0,46');
  });

  it.each([null, undefined, '', 'abc'])('prints a dash for %p', (value) => {
    expect(formatDecimal(value as unknown as number, 2)).toBe('—');
  });
});
