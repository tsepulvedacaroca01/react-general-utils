import {
  amountStepMark,
  amountToStep,
  describeAmountRange,
  stepToAmount,
} from './amountRangeSteps';
import formatBytes from './formatBytes';
import formatCompactAmount from './formatCompactAmount';
import formatCurrency from './formatCurrency';

describe('formatBytes', () => {
  it('prints whole bytes and KB without decimals', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(812)).toBe('812 B');
    expect(formatBytes(2048)).toBe('2 KB');
  });

  it('uses binary steps (1024), like the OS file manager', () => {
    expect(formatBytes(1023)).toBe('1.023 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1024 * 1024)).toBe('1,0 MB');
  });

  it('prints one decimal from MB up, with the es-CL comma', () => {
    expect(formatBytes(4.6 * 1024 * 1024)).toBe('4,6 MB');
    expect(formatBytes(2.5 * 1024 ** 3)).toBe('2,5 GB');
  });

  it('stops at GB', () => {
    expect(formatBytes(2048 * 1024 ** 3)).toBe('2.048,0 GB');
  });

  it.each([null, undefined, -1, NaN, Infinity])('prints a dash for %p', (value) => {
    expect(formatBytes(value as number)).toBe('—');
  });
});

describe('formatCompactAmount', () => {
  it('prints the whole amount under a million, grouped', () => {
    expect(formatCompactAmount(950000)).toBe('$950.000');
    expect(formatCompactAmount(0)).toBe('$0');
  });

  it('says millones, with the Chilean scale', () => {
    expect(formatCompactAmount(482_000_000)).toBe('$482 millones');
    expect(formatCompactAmount(1_500_000)).toBe('$1,5 millones');
  });

  it('says mil millones for 10^9 and billones for 10^12', () => {
    expect(formatCompactAmount(14_400_000_000)).toBe('$14,4 mil millones');
    expect(formatCompactAmount(2_000_000_000_000)).toBe('$2 billones');
  });

  it('uses the singular for exactly one unit', () => {
    expect(formatCompactAmount(1_000_000)).toBe('$1 millón');
    expect(formatCompactAmount(1_000_000_000)).toBe('$1 mil millón');
    expect(formatCompactAmount(1_000_000_000_000)).toBe('$1 billón');
  });

  it('drops the trailing ",0"', () => {
    expect(formatCompactAmount(2_000_000)).toBe('$2 millones');
  });

  it('signs a negative amount with the true minus sign', () => {
    expect(formatCompactAmount(-482_000_000)).toBe('−$482 millones');
    expect(formatCompactAmount(-950000)).toBe('−$950.000');
  });
});

describe('formatCurrency', () => {
  it('formats whole CLP-style currency amounts by default', () => {
    expect(formatCurrency(1250000)).toBe('$1.250.000');
    expect(formatCurrency(0)).toBe('$0');
    expect(formatCurrency(-5000)).toBe('−$5.000');
  });

  it('supports custom symbols and fixed fraction digits', () => {
    expect(formatCurrency(1250.5, { symbol: 'US$ ', fractionDigits: 2 })).toBe('US$ 1.250,50');
    expect(formatCurrency('42.5', { symbol: 'UF ', fractionDigits: 1 })).toBe('UF 42,5');
  });

  it('returns the fallback dash for empty or non-numeric inputs', () => {
    expect(formatCurrency(null)).toBe('—');
    expect(formatCurrency(undefined)).toBe('—');
    expect(formatCurrency('abc', { empty: 'N/A' })).toBe('N/A');
  });
});

describe('amountRangeSteps', () => {
  it('maps values outward to slider steps and back', () => {
    expect(amountToStep('', 'min')).toBe(0);
    expect(amountToStep('', 'max')).toBe(6);
    expect(amountToStep('3000000', 'min')).toBe(1);
    expect(amountToStep('3000000', 'max')).toBe(2);
    expect(stepToAmount(0, 'min')).toBe('');
    expect(stepToAmount(6, 'max')).toBe('');
    expect(stepToAmount(3, 'min')).toBe('10000000');
  });

  it('formats step marks and range descriptions', () => {
    expect(amountStepMark(0)).toBe('$0');
    expect(amountStepMark(3)).toBe('$10M');
    expect(amountStepMark(6)).toBe('+$100M');
    expect(describeAmountRange('', '')).toBe('Cualquier monto');
    expect(describeAmountRange('1000000', '')).toBe('Desde $1.000.000');
    expect(describeAmountRange('', '5000000')).toBe('Hasta $5.000.000');
    expect(describeAmountRange('1000000', '5000000')).toBe('$1.000.000 – $5.000.000');
  });
});
