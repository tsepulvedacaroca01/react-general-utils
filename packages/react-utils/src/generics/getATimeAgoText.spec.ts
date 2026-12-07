import getATimeAgoText from './getATimeAgoText';

describe('getATimeAgoText', () => {
  const now = new Date('2026-10-14T12:00:00Z');

  it('says Hoy for the same day', () => {
    expect(getATimeAgoText(new Date('2026-10-14T08:00:00Z'), now)).toBe('Hoy');
  });

  it('uses singular for one day ago and plural for more', () => {
    expect(getATimeAgoText(new Date('2026-10-13T12:00:00Z'), now)).toBe('Hace 1 día');
    expect(getATimeAgoText(new Date('2026-10-09T12:00:00Z'), now)).toBe('Hace 5 días');
  });

  it('clamps future dates to Hoy', () => {
    expect(getATimeAgoText(new Date('2026-10-20T12:00:00Z'), now)).toBe('Hoy');
  });
});
