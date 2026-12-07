import dayJs from 'dayjs';

function dateFormatShort(date: string | dayJs.Dayjs | undefined | null): string {
  return dayJs(date).format('DD MMM YYYY');
}

export default dateFormatShort;
