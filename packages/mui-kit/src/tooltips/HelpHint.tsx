'use client';

import HelpOutlineIcon from '@mui/icons-material/HelpOutlined';
import IconButton from '@mui/material/IconButton';
import type { SxProps, Theme } from '@mui/material/styles';
import React from 'react';

import type { TooltipProps } from './Tooltip';
import Tooltip from './Tooltip';

export type HelpHintProps = {
  /** Concepto explicado (nombra el control accesible como «Qué es {label}»). */
  label: string;
  /** Explicación contextual mostrada dentro del tooltip. */
  help: React.ReactNode;
  /** Cuando es `true` (por defecto), se renderiza como botón enfocable con teclado y táctil. */
  focusable?: boolean;
  /** Tamaño del ícono en píxeles. */
  size?: number;
  placement?: TooltipProps['placement'];
  anchor?: TooltipProps['anchor'];
  /** Prefijo para el `aria-label` (por defecto `'Qué es'`). */
  ariaLabelPrefix?: string;
  sx?: SxProps<Theme>;
};

/** Ícono de ayuda «?» accesible con apertura inmediata en pantallas táctiles. */
function HelpHint({
  label,
  help,
  focusable = true,
  size = 16,
  placement = 'top',
  anchor,
  ariaLabelPrefix = 'Qué es',
  sx,
}: HelpHintProps) {
  const ariaLabel = `${ariaLabelPrefix} ${label}`;

  return (
    <Tooltip
      title={help}
      placement={placement}
      {...(anchor && { anchor })}
      describeChild
      enterTouchDelay={0}
      leaveTouchDelay={8000}
      maxWidth={340}
    >
      {focusable ? (
        <IconButton
          size="small"
          aria-label={ariaLabel}
          sx={[
            {
              p: 0.25,
              color: 'text.disabled',
              '&:hover, &:focus-visible': { color: 'primary.main' },
            },
            ...(Array.isArray(sx) ? sx : [sx ?? {}]),
          ]}
        >
          <HelpOutlineIcon sx={{ fontSize: size }} />
        </IconButton>
      ) : (
        <HelpOutlineIcon
          aria-label={ariaLabel}
          sx={[
            { fontSize: size, color: 'text.disabled', cursor: 'help' },
            ...(Array.isArray(sx) ? sx : [sx ?? {}]),
          ]}
        />
      )}
    </Tooltip>
  );
}

export default HelpHint;
