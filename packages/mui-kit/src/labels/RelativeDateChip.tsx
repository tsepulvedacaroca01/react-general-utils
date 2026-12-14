'use client';

import Chip from '@mui/material/Chip';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import dateTimeFormat from '@tsepulvedacaroca01/react-utils/date-format/dateTime';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime.js';
import React from 'react';

import { softChipColors } from '../theme/readableColor';
import Tooltip from '../tooltips/Tooltip';

dayjs.extend(relativeTime);

export type RelativeDateChipProps = {
  /** Fecha ISO a posicionar respecto del día actual. */
  date: string | null | undefined;
  /** Etiqueta usada cuando la fecha coincide con hoy (por defecto `'Hoy'`). */
  todayLabel?: string;
};

/** Chip compacto que distingue visualmente fechas pasadas, de hoy o futuras. */
function RelativeDateChip({ date, todayLabel = 'Hoy' }: RelativeDateChipProps) {
  if (!date) return null;

  const target = dayjs(date);
  if (!target.isValid()) return null;

  const now = dayjs();
  const isToday = target.isSame(now, 'day');
  const isPast = !isToday && target.isBefore(now);

  const color = isToday ? '#e65100' : isPast ? '#616161' : '#0284c7';
  const bgColor = isToday
    ? alpha('#ff9800', 0.1)
    : isPast
      ? alpha('#9e9e9e', 0.14)
      : alpha('#0284c7', 0.1);

  const relative = target.fromNow();
  const label = isToday ? todayLabel : relative.charAt(0).toUpperCase() + relative.slice(1);

  return (
    <Tooltip arrow placement="top" title={<Typography variant="caption">{dateTimeFormat(date)}</Typography>}>
      <Chip
        size="small"
        label={label}
        sx={(t) => ({
          ...softChipColors(t, color, bgColor),
          fontWeight: 700,
          fontSize: '0.65rem',
          border: '1px solid',
          cursor: 'default',
        })}
      />
    </Tooltip>
  );
}

export default RelativeDateChip;
