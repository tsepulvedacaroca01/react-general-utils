import dayjs from 'dayjs';

import monthlySeries, { lastMonthKeys } from './monthlySeries';

describe('monthlySeries', () => {
  const now = dayjs('2026-04-15');

  it('generates the last N month keys in chronological order', () => {
    expect(lastMonthKeys(3, now)).toEqual(['2026-02-01', '2026-03-01', '2026-04-01']);
  });

  it('aligns points per entity with emptyValue gaps and ignores out-of-window rows', () => {
    const points = [
      { id: 'a', month: '2026-02-01', total: 10 },
      { id: 'a', month: '2026-04-01', total: 30 },
      { id: 'b', month: '2026-03-01', total: 5 },
      { id: 'c', month: '2025-01-01', total: 99 },
    ];

    const series = monthlySeries(points, (p) => p.id, (p) => p.total, 3, null, now);

    expect(series.get('a')).toEqual([10, null, 30]);
    expect(series.get('b')).toEqual([null, 5, null]);
    expect(series.has('c')).toBe(false);
  });
});
