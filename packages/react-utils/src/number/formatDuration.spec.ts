import formatDuration from './formatDuration';

describe('formatDuration', () => {
  it('shows milliseconds under a second', () => {
    expect(formatDuration(850)).toBe('850 ms');
    expect(formatDuration(0)).toBe('0 ms');
    expect(formatDuration(849.6)).toBe('850 ms');
  });

  it('shows seconds with a decimal comma from a second on', () => {
    expect(formatDuration(1000)).toBe('1 s');
    expect(formatDuration(1234)).toBe('1,2 s');
    expect(formatDuration(65000)).toBe('65 s');
  });

  it('has a dash without a figure', () => {
    expect(formatDuration(null)).toBe('—');
    expect(formatDuration(undefined)).toBe('—');
    expect(formatDuration(Number.NaN)).toBe('—');
  });
});
