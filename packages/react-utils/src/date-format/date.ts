import dayJs from 'dayjs';

function dateFormat(date: string | dayJs.Dayjs | undefined | null): string {
  return dayJs(date).format('dddd DD [de] MMMM [del] YYYY');
}

export default dateFormat;
