'use client';

import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import React from 'react';

import type { GuardedCloseLabels } from './useGuardedClose';
import useGuardedClose from './useGuardedClose';

export type ModalTone = 'neutral' | 'danger' | 'warning' | 'success';

const TONE_PALETTE = {
  neutral: 'primary',
  danger: 'error',
  warning: 'warning',
  success: 'success',
} as const satisfies Record<ModalTone, 'primary' | 'error' | 'warning' | 'success'>;

export type ModalHeaderAction = {
  key: string;
  icon: React.ReactNode;
  tooltip: string;
  onClick: () => void;
  active?: boolean;
};

export type ModalHeaderProps = {
  /** Ícono renderizado dentro del mosaico 36×36. */
  icon: React.ReactNode;
  /** Tono semántico del mosaico de ícono (por defecto `'neutral'`). */
  tone?: ModalTone;
  /** Color de acento explícito que reemplaza al color del tono. */
  accentColor?: string;
  /** Título principal del modal. */
  title: React.ReactNode;
  /** Limita un título de texto a esta cantidad máxima de líneas con elipsis. */
  titleLines?: number;
  /** Subtítulo secundario bajo el título. */
  subtitle?: React.ReactNode;
  /** Chips o badges renderizados en línea junto al título. */
  chips?: React.ReactNode;
  /** Acciones adicionales de ícono antes del botón de cierre. */
  actions?: ModalHeaderAction[];
  /** Callback de cierre del modal. */
  onClose: () => void;
  /** Texto accesible y tooltip del botón de cierre (por defecto `'Cerrar'`). */
  closeTooltip?: string;
  /** Textos personalizables del popover de descarte cuando el formulario está modificado. */
  guardedCloseLabels?: GuardedCloseLabels;
  /** Aplica un degradado sutil al fondo del encabezado. */
  gradient?: boolean;
  /** Contenido adicional bajo la fila del título (p. ej. pestañas o filtros). */
  children?: React.ReactNode;
};

export function ModalHeader({
  icon,
  tone = 'neutral',
  accentColor,
  title,
  titleLines,
  subtitle,
  chips,
  actions,
  onClose,
  closeTooltip = 'Cerrar',
  guardedCloseLabels,
  gradient = false,
  children,
}: ModalHeaderProps): React.ReactElement {
  const palette = TONE_PALETTE[tone];
  const close = useGuardedClose(onClose, guardedCloseLabels);

  const titleNode = (
    <Typography
      component="span"
      variant="h6"
      sx={{
        fontWeight: 700,
        lineHeight: 1.2,
        ...(titleLines
          ? {
              display: '-webkit-box',
              WebkitLineClamp: titleLines,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }
          : {}),
      }}
    >
      {title}
    </Typography>
  );

  return (
    <>
      <DialogTitle
        sx={{
          pb: children ? 1 : 1.5,
          flexShrink: 0,
          ...(gradient
            ? {
                background: (theme) =>
                  `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.06)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
              }
            : {}),
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: 'center' }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 1.5,
                bgcolor: (theme) => alpha(accentColor ?? theme.palette[palette].main, 0.1),
                color: (theme) => accentColor ?? theme.palette[palette].main,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              {chips != null ? (
                <Stack
                  direction="row"
                  sx={{ alignItems: 'center', flexWrap: 'wrap', columnGap: 1.5, rowGap: 0.5 }}
                >
                  {titleNode}
                  <Stack
                    direction="row"
                    sx={{ alignItems: 'center', flexWrap: 'wrap', columnGap: 0.75, rowGap: 0.5 }}
                  >
                    {chips}
                  </Stack>
                </Stack>
              ) : (
                titleNode
              )}
              {subtitle != null && (
                <Typography variant="caption" sx={{ color: 'text.secondary' }} component="div">
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', flexShrink: 0 }}>
            {actions?.map(({ key, icon: actionIcon, tooltip, onClick, active = false }) => (
              <Tooltip key={key} title={tooltip} arrow>
                <IconButton
                  size="small"
                  aria-label={tooltip}
                  aria-pressed={active}
                  onClick={onClick}
                  sx={{
                    color: active ? 'primary.main' : 'text.secondary',
                    bgcolor: (theme) =>
                      active ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                  }}
                >
                  {actionIcon}
                </IconButton>
              </Tooltip>
            ))}
            <Tooltip title={closeTooltip} arrow>
              <IconButton size="small" aria-label={closeTooltip} onClick={close.onClick}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {close.popover}
          </Stack>
        </Stack>

        {children}
      </DialogTitle>
      <Divider />
    </>
  );
}

export default ModalHeader;
