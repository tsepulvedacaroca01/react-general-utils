import roundDecimals from './roundDecimals';

describe('roundDecimals', () => {
  it('removes floating-point division noise', () => {
    expect(roundDecimals(133.33333333333334)).toBe(133.33);
    expect(roundDecimals(396.8503937007874)).toBe(396.85);
  });

  it('rounds half away from zero, also for negatives', () => {
    expect(roundDecimals(1.005)).toBe(1.01);
    expect(roundDecimals(-1.005)).toBe(-1.01);
    expect(roundDecimals(2.5, 0)).toBe(3);
  });

  it('leaves exact values and non-finite numbers untouched', () => {
    expect(roundDecimals(12.5)).toBe(12.5);
    expect(roundDecimals(7)).toBe(7);
    expect(roundDecimals(Number.NaN)).toBeNaN();
    expect(roundDecimals(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
  });
});
