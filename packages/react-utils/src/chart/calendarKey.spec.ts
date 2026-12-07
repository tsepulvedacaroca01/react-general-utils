import { calendarKeyToChartX, calendarKeyToDay, chartXToDay, formatCalendarKey } from './calendarKey';

describe('calendarKey', () => {
  it('places calendar keys at UTC midnight and round-trips to the exact same day', () => {
    const x = calendarKeyToChartX('2026-10-01');

    expect(x).toBe(Date.UTC(2026, 9, 1));
    expect(chartXToDay(x).format('YYYY-MM-DD')).toBe('2026-10-01');
    expect(calendarKeyToDay('2026-10-01').format('YYYY-MM-DD')).toBe('2026-10-01');
    expect(formatCalendarKey('2026-10-15', 'YYYY/MM/DD')).toBe('2026/10/15');
  });

  it('falls back to Date.parse for non-calendar strings', () => {
    const iso = '2026-10-01T14:30:00Z';
    expect(calendarKeyToChartX(iso)).toBe(Date.UTC(2026, 9, 1));
    expect(calendarKeyToChartX('not-a-date')).toBeNaN();
  });
});
