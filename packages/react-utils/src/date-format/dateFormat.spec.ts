import dayjs from 'dayjs';
import 'dayjs/locale/es';

import dateFormat from './date';
import dateFormatShort from './dateFormatShort';
import dateTimeFormat from './dateTime';
import dateTimeFormatShort from './dateTimeShort';
import timeFormat from './time';

describe('date-format', () => {
  beforeAll(() => {
    dayjs.locale('es');
  });

  it('formats full dates in Spanish', () => {
    expect(dateFormat('2026-10-14T14:30:00')).toBe('miércoles 14 de octubre del 2026');
    expect(dateFormat(dayjs('2026-10-14T14:30:00'))).toBe('miércoles 14 de octubre del 2026');
  });

  it('formats short dates', () => {
    expect(dateFormatShort('2026-10-14T14:30:00')).toMatch(/^14 oct\.? 2026$/i);
  });

  it('formats full date-time strings', () => {
    expect(dateTimeFormat('2026-10-14T14:30:00')).toBe('miércoles 14 de octubre del 2026 a las 14:30');
  });

  it('formats short date-time strings', () => {
    expect(dateTimeFormatShort('2026-10-14T14:30:00')).toMatch(/^14 oct\.? 2026 14:30$/i);
  });

  it('formats time strings with or without microseconds and dayjs instances', () => {
    expect(timeFormat('14:35:20')).toBe('14:35');
    expect(timeFormat('09:05:12.123456')).toBe('09:05');
    expect(timeFormat(' 07:45:00 ')).toBe('07:45');
    expect(timeFormat(dayjs('2026-10-14T18:20:00'))).toBe('18:20');
  });

  it('returns empty string for null, undefined, or invalid time strings', () => {
    expect(timeFormat(null)).toBe('');
    expect(timeFormat(undefined)).toBe('');
    expect(timeFormat('not-a-time')).toBe('');
  });
});
