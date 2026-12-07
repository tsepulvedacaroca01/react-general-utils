import describePeriodChange from './describePeriodChange';
import formatPercent from './formatPercent';
import formatSignedPercent from './formatSignedPercent';
import relativeDifference from './relativeDifference';

describe('formatPercent', () => {
  it('shows the figure computed with one decimal at most', () => {
    expect(formatPercent(37)).toBe('37 %');
    expect(formatPercent(37.34)).toBe('37,3 %');
    expect(formatPercent(0)).toBe('0 %');
  });

  it('shows a dash, never 0 %, when missing', () => {
    expect(formatPercent(null)).toBe('—');
    expect(formatPercent(undefined)).toBe('—');
  });
});

describe('formatSignedPercent', () => {
  it('rounds to whole percent and signs the result', () => {
    expect(formatSignedPercent(18.4)).toBe('+18%');
    expect(formatSignedPercent(-34.6)).toBe('−35%');
  });

  it('uses the true minus sign (U+2212), not a hyphen', () => {
    expect(formatSignedPercent(-5)).toContain('−');
    expect(formatSignedPercent(-5)).not.toContain('-');
  });

  it('prints a bare 0% when the rounded figure is zero, with no sign', () => {
    expect(formatSignedPercent(0)).toBe('0%');
    expect(formatSignedPercent(0.4)).toBe('0%');
    expect(formatSignedPercent(-0.4)).toBe('0%');
  });

  it('keeps fixed decimals when asked, with the comma of es-CL', () => {
    expect(formatSignedPercent(12.34, 1)).toBe('+12,3%');
    expect(formatSignedPercent(-0.44, 1)).toBe('−0,4%');
  });

  it('drops the sign when the figure rounds to zero at that precision', () => {
    expect(formatSignedPercent(0.04, 1)).toBe('0,0%');
    expect(formatSignedPercent(-0.04, 1)).toBe('0,0%');
  });

  it('groups thousands', () => {
    expect(formatSignedPercent(1500)).toBe('+1.500%');
  });
});

describe('relativeDifference', () => {
  it('is the change of `other` as a percentage of `base`', () => {
    expect(relativeDifference(100, 150)).toBe(50);
    expect(relativeDifference(200, 100)).toBe(-50);
    expect(relativeDifference(100, 100)).toBe(0);
  });

  it('measures against the magnitude of a negative base', () => {
    expect(relativeDifference(-100, -50)).toBe(50);
  });

  it('returns null without a base or a comparison', () => {
    expect(relativeDifference(0, 10)).toBeNull();
    expect(relativeDifference(null, 10)).toBeNull();
    expect(relativeDifference(10, undefined)).toBeNull();
  });
});

describe('describePeriodChange', () => {
  it('words the change against the window', () => {
    expect(describePeriodChange({ current: 112, previous: 100, percent: 12.5 })).toBe(
      '+12,5% vs. 12 meses anteriores',
    );
  });

  it('uses the given window in months', () => {
    expect(describePeriodChange({ current: 80, previous: 100, percent: -20 }, 6)).toBe(
      '−20,0% vs. 6 meses anteriores',
    );
  });

  it('says "new" when the previous period was empty and this one is not', () => {
    expect(describePeriodChange({ current: 5, previous: 0, percent: null })).toBe(
      'Nuevo: sin actividad en los 12 meses anteriores',
    );
  });

  it('returns null when there is nothing to report', () => {
    expect(describePeriodChange({ current: 0, previous: 0, percent: null })).toBeNull();
    expect(describePeriodChange(null)).toBeNull();
    expect(describePeriodChange(undefined)).toBeNull();
  });
});
