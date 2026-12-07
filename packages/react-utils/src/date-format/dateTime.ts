import dayJs from 'dayjs';

function dateTimeFormat(dateTime: string | dayJs.Dayjs | undefined | null): string {
  return dayJs(dateTime).format('dddd DD [de] MMMM [del] YYYY [a las] HH:mm');
}

export default dateTimeFormat;
