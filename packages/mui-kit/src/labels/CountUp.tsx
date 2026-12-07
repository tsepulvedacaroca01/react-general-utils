'use client';

import Chip from '@mui/material/Chip';
import dayJs from 'dayjs';
import React from 'react';

export type CountUpRange = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export type CountUpColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'error'
  | 'info'
  | 'success'
  | 'warning';

export type CountUpDisplay = 'seconds' | 'minutes' | 'hours' | 'days';

export type CountUpProps = {
  startAt: dayJs.Dayjs;
  display?: CountUpDisplay;
  withChildrenDetails?: boolean;
  colors?: Partial<Record<CountUpColor, CountUpRange>>;
};

export const DEFAULT_COUNTUP_COLORS: Partial<Record<CountUpColor, CountUpRange>> = {
  success: { days: 0, hours: 0, minutes: 20, seconds: 0 },
  warning: { days: 0, hours: 0, minutes: 40, seconds: 0 },
  error: { days: 0, hours: 1, minutes: 0, seconds: 0 },
};

/** Convierte un rango `{ days, hours, minutes, seconds }` a segundos totales. */
export function rangeToSeconds(range: CountUpRange): number {
  return range.days * 86400 + range.hours * 3600 + range.minutes * 60 + range.seconds;
}

/** Selecciona el color correspondiente al tiempo transcurrido en segundos. */
export function resolveCountUpColor(
  diffInSeconds: number,
  colors: Partial<Record<CountUpColor, CountUpRange>>,
): CountUpColor {
  const ordered = Object.entries(colors)
    .filter((entry): entry is [CountUpColor, CountUpRange] => Boolean(entry[1]))
    .map(([color, range]) => ({ color, seconds: rangeToSeconds(range) }))
    .sort((a, b) => a.seconds - b.seconds);

  if (ordered.length === 0) return 'default';

  for (const entry of ordered) {
    if (diffInSeconds <= entry.seconds) return entry.color;
  }

  return ordered[ordered.length - 1].color;
}

/** Formatea la diferencia transcurrida según el modo de visualización solicitado. */
export function formatCountUpDisplay(
  diffInSeconds: number,
  display: CountUpDisplay,
  withChildrenDetails: boolean,
): string | number {
  const safeSeconds = Math.max(0, diffInSeconds);
  const diffInMinutes = Math.floor(safeSeconds / 60);
  const diffInHours = Math.floor(safeSeconds / 3600);
  const diffInDays = Math.floor(safeSeconds / 86400);

  const secondsText = (safeSeconds % 60).toString().padStart(2, '0');
  const minutesText = (diffInMinutes % 60).toString().padStart(2, '0');
  const hoursText = (diffInHours % 24).toString().padStart(2, '0');

  switch (display) {
    case 'seconds':
      return safeSeconds;
    case 'minutes':
      return withChildrenDetails
        ? `${diffInMinutes.toString().padStart(2, '0')}:${secondsText}`
        : diffInMinutes;
    case 'hours':
      return withChildrenDetails
        ? `${diffInHours.toString().padStart(2, '0')}:${minutesText}:${secondsText}`
        : diffInHours;
    case 'days':
      return withChildrenDetails
        ? `${diffInDays} ${hoursText}:${minutesText}:${secondsText}`
        : diffInDays;
    default:
      return diffInHours;
  }
}

/** Chip con cronómetro ascendente que cambia de color según umbrales de tiempo transcurrido. */
function CountUp({
  startAt,
  display = 'hours',
  withChildrenDetails = true,
  colors = DEFAULT_COUNTUP_COLORS,
}: CountUpProps): React.ReactElement {
  const [now, setNow] = React.useState<dayJs.Dayjs>(() => dayJs());

  React.useEffect(() => {
    const id = setInterval(() => setNow(dayJs()), 1000);
    return () => clearInterval(id);
  }, []);

  const diffInSeconds = now.diff(startAt, 'second');
  const displayColor = React.useMemo(
    () => resolveCountUpColor(diffInSeconds, colors),
    [colors, diffInSeconds],
  );
  const textToDisplay = React.useMemo(
    () => formatCountUpDisplay(diffInSeconds, display, withChildrenDetails),
    [diffInSeconds, display, withChildrenDetails],
  );

  return <Chip label={textToDisplay} color={displayColor} />;
}

export default CountUp;
