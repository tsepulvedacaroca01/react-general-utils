'use client';

import Typography from '@mui/material/Typography';
import dateFormatShort from '@tsepulvedacaroca01/react-utils/date-format/dateFormatShort';
import dateTimeFormat from '@tsepulvedacaroca01/react-utils/date-format/dateTime';
import { useMinuteTick } from '@tsepulvedacaroca01/react-utils/hooks/useTime';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime.js';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';

dayjs.extend(relativeTime);

const MAX_RELATIVE_DAYS = 30;
const JUST_NOW_SECONDS = 45;

export type RelativeDateLabels = {
  justNowPast?: string;
  justNowFuture?: string;
};

export type RelativeDateProps = {
  /** Fecha/hora en formato ISO. */
  value: string | null | undefined;
  variant?: 'body2' | 'caption';
  /** Texto mostrado cuando la fecha no existe o es inválida. */
  placeholder?: string;
  labels?: RelativeDateLabels;
  /**
   * Activa refresco cada 60 segundos usando el ticker compartido (`useMinuteTick`).
   * Mantener `false` (por defecto) en tablas estáticas.
   */
  live?: boolean;
};

/** Formatea una fecha como texto relativo corto o fecha absoluta pasada la ventana de 30 días. */
export function getRelativeDateText(
  target: dayjs.Dayjs,
  now: dayjs.Dayjs = dayjs(),
  labels?: RelativeDateLabels,
): string {
  const secondsAway = Math.abs(target.diff(now, 'second'));
  const isPast = target.isBefore(now);

  if (secondsAway < JUST_NOW_SECONDS) {
    return isPast
      ? (labels?.justNowPast ?? 'hace un momento')
      : (labels?.justNowFuture ?? 'en un momento');
  }
  if (Math.abs(target.diff(now, 'day')) > MAX_RELATIVE_DAYS) return dateFormatShort(target);

  return target.from(now);
}

/** Muestra una fecha en formato relativo corto con la fecha y hora exacta en un tooltip. */
function RelativeDate({
  value,
  variant = 'body2',
  placeholder = '—',
  labels,
  live = false,
}: RelativeDateProps) {
  const minuteTick = useMinuteTick(live);
  void minuteTick;
  const target = value ? dayjs(value) : null;

  if (!value || !target || !target.isValid()) {
    return (
      <Typography variant={variant} sx={{ color: 'text.secondary' }} component="span">
        {placeholder}
      </Typography>
    );
  }

  return (
    <Tooltip title={dateTimeFormat(value)} arrow placement="top">
      <Typography
        component="time"
        dateTime={target.toISOString()}
        variant={variant}
        suppressHydrationWarning
        sx={{
          color: variant === 'caption' ? 'text.secondary' : 'text.primary',
          fontVariantNumeric: 'tabular-nums',
          whiteSpace: 'nowrap',
        }}
      >
        {getRelativeDateText(target, dayjs(), labels)}
      </Typography>
    </Tooltip>
  );
}

export default RelativeDate;
