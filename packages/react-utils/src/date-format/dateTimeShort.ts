import dayJs from 'dayjs';

/** Short single-line date-time (e.g. `14 oct 2026 14:30`) for table cells where the full text lives in a tooltip. */
function dateTimeFormatShort(dateTime: string | dayJs.Dayjs | undefined | null): string {
  return dayJs(dateTime).format('DD MMM YYYY HH:mm');
}

export default dateTimeFormatShort;
