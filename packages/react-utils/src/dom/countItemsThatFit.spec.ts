import countItemsThatFit from './countItemsThatFit';

describe('countItemsThatFit', () => {
  it('counts all items that fit including gaps between them', () => {
    expect(countItemsThatFit([40, 40, 40], 136, 8)).toBe(3);
    expect(countItemsThatFit([40, 40, 40], 90, 8)).toBe(2);
    expect(countItemsThatFit([100, 20], 80, 8)).toBe(0);
  });

  it('absorbs half a pixel of sub-pixel rounding slack', () => {
    expect(countItemsThatFit([50.4], 50, 8)).toBe(1);
    expect(countItemsThatFit([50.6], 50, 8)).toBe(0);
  });

  it('handles an empty list', () => {
    expect(countItemsThatFit([], 100, 8)).toBe(0);
  });
});
