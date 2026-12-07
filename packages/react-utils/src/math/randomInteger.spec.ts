import randomInteger from './randomInteger';

describe('randomInteger', () => {
  it('returns integers within the inclusive [min, max] bounds', () => {
    for (let i = 0; i < 50; i += 1) {
      const value = randomInteger(3, 7);

      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(3);
      expect(value).toBeLessThanOrEqual(7);
    }
  });

  it('returns min when min equals max', () => {
    expect(randomInteger(5, 5)).toBe(5);
  });
});
