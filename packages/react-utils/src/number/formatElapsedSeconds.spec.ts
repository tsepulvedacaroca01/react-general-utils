import formatElapsedSeconds from './formatElapsedSeconds';

describe('formatElapsedSeconds', () => {
  it('says seconds under a minute', () => {
    expect(formatElapsedSeconds(0)).toBe('0 s');
    expect(formatElapsedSeconds(30)).toBe('30 s');
    expect(formatElapsedSeconds(59.6)).toBe('1 min');
  });

  it('says minutes and seconds, dropping a zero remainder', () => {
    expect(formatElapsedSeconds(95)).toBe('1 min 35 s');
    expect(formatElapsedSeconds(120)).toBe('2 min');
    expect(formatElapsedSeconds(3599)).toBe('59 min 59 s');
  });

  it('says hours and minutes from an hour on', () => {
    expect(formatElapsedSeconds(3600)).toBe('1 h');
    expect(formatElapsedSeconds(3900)).toBe('1 h 5 min');
  });

  it('has a dash without a figure', () => {
    expect(formatElapsedSeconds(null)).toBe('—');
    expect(formatElapsedSeconds(undefined)).toBe('—');
    expect(formatElapsedSeconds(Number.NaN)).toBe('—');
    expect(formatElapsedSeconds(-3)).toBe('—');
  });
});
