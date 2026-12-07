'use client';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import dateFormatShort from '@tsepulvedacaroca01/react-utils/date-format/dateFormatShort';
import dateTimeFormat from '@tsepulvedacaroca01/react-utils/date-format/dateTime';
import dayjs from 'dayjs';
import React from 'react';

import { softChipColors } from '../theme/readableColor';
import Tooltip from '../tooltips/Tooltip';

const DAY_S = 86_400;

export type DeadlineRangeStyle = {
  color: string;
  bgColor: string;
};

export type DeadlineChipLabels = {
  expired?: string;
  lessThanMinute?: string;
  remainingPrefix?: string;
};

export type DeadlineChipProps = {
  deadline: string;
  /** Umbral inferior en segundos debajo del cual aplica `danger` (por defecto `0`). */
  dangerSeconds?: number;
  /** Umbral superior en segundos debajo del cual aplica `warning` (por defecto 3 días). */
  warningSeconds?: number;
  danger?: DeadlineRangeStyle;
  warning?: DeadlineRangeStyle;
  success?: DeadlineRangeStyle;
  labels?: DeadlineChipLabels;
};

const DEFAULT_DANGER: DeadlineRangeStyle = { color: '#b71c1c', bgColor: alpha('#f44336', 0.1) };
const DEFAULT_WARNING: DeadlineRangeStyle = { color: '#e65100', bgColor: alpha('#ff9800', 0.1) };
const DEFAULT_SUCCESS: DeadlineRangeStyle = { color: '#2e7d32', bgColor: alpha('#4caf50', 0.1) };

/** Clasifica un plazo según los segundos restantes. */
export function resolveDeadlineSeverity(
  diffSeconds: number,
  dangerSeconds = 0,
  warningSeconds = 3 * DAY_S,
): 'danger' | 'warning' | 'success' {
  if (diffSeconds < dangerSeconds) return 'danger';
  if (diffSeconds < warningSeconds) return 'warning';
  return 'success';
}

/** Construye el texto de tiempo restante para el tooltip de `DeadlineChip`. */
export function formatRemainingDeadline(
  target: dayjs.Dayjs,
  now: dayjs.Dayjs,
  dangerSeconds = 0,
  labels?: DeadlineChipLabels,
): string {
  const diffSeconds = target.diff(now, 'second', true);
  if (diffSeconds < dangerSeconds) return labels?.expired ?? 'Plazo vencido';

  const days = target.diff(now, 'day');
  const hours = target.diff(now.add(days, 'day'), 'hour');
  const minutes = target.diff(now.add(days, 'day').add(hours, 'hour'), 'minute');
  const parts: string[] = [];

  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);

  if (parts.length === 0) return labels?.lessThanMinute ?? 'Menos de 1 minuto';
  return `${labels?.remainingPrefix ?? 'Quedan'} ${parts.join(' ')}`;
}

/** Chip de fecha límite con severidad por color y cuenta regresiva en tooltip. */
function DeadlineChip({
  deadline,
  dangerSeconds = 0,
  warningSeconds = 3 * DAY_S,
  danger = DEFAULT_DANGER,
  warning = DEFAULT_WARNING,
  success = DEFAULT_SUCCESS,
  labels,
}: DeadlineChipProps) {
  const [, forceUpdate] = React.useReducer((x: number) => x + 1, 0);

  const target = dayjs(deadline);
  const now = dayjs();
  const diffSeconds = target.diff(now, 'second', true);

  const severity = resolveDeadlineSeverity(diffSeconds, dangerSeconds, warningSeconds);
  const range = severity === 'danger' ? danger : severity === 'warning' ? warning : success;
  const tooltipText = formatRemainingDeadline(target, now, dangerSeconds, labels);

  React.useEffect(() => {
    const id = setInterval(forceUpdate, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <Tooltip
      title={
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" sx={{ display: 'block', fontWeight: 700 }}>
            {tooltipText}
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', opacity: 0.8 }}>
            {dateTimeFormat(deadline)}
          </Typography>
        </Box>
      }
      arrow
      placement="top"
    >
      <Chip
        size="small"
        label={dateFormatShort(deadline)}
        sx={(t) => ({
          ...softChipColors(t, range.color, range.bgColor),
          fontWeight: 600,
          fontSize: '0.72rem',
          border: '1px solid',
          cursor: 'default',
        })}
      />
    </Tooltip>
  );
}

export default DeadlineChip;
