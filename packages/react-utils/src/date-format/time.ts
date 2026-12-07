import dayJs from 'dayjs';

function timeFormat(time: string | dayJs.Dayjs | undefined | null): string {
  if (time == null) return '';
  if (dayJs.isDayjs(time)) return time.format('HH:mm');

  // APIs may return "HH:mm:ss" or "HH:mm:ss.ffffff" — normalize to HH:mm:ss for reliable parsing.
  const timeStr = String(time).trim();
  const timeOnly = timeStr.includes('.') ? timeStr.split('.')[0] : timeStr.substring(0, 8);
  const parsed = dayJs(`1970-01-01T${timeOnly}`);

  return parsed.isValid() ? parsed.format('HH:mm') : '';
}

export default timeFormat;
