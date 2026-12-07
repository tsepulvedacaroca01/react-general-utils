import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React from 'react';

import { readableColor } from '../theme/readableColor';

export type StatusDotProps = {
  /** Nombre del estado como texto plano. */
  label: string;
  /** Color del punto indicador (ajustado automáticamente en modo oscuro). */
  color: string;
  /** Ícono opcional previo al punto para no depender solo del color. */
  icon?: React.ReactNode;
  /** Pulso suave para estados activos («En progreso»). */
  pulse?: boolean;
  /** Permite múltiples líneas en etiquetas extensas. */
  wrap?: boolean;
};

/** Indicador liviano de estado mediante un punto de color junto a texto normal. */
function StatusDot({ label, color, icon, pulse = false, wrap = false }: StatusDotProps) {
  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: wrap ? 'flex-start' : 'center', minWidth: 0 }}>
      {icon}
      <Box
        aria-hidden
        sx={{
          width: 8,
          height: 8,
          flexShrink: 0,
          mt: wrap ? '6px' : 0,
          borderRadius: '50%',
          bgcolor: (t) => readableColor(t, color),
          ...(pulse && {
            animation: 'statusDotPulse 1.6s ease-in-out infinite',
            '@keyframes statusDotPulse': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0.35 },
            },
          }),
        }}
      />
      <Typography
        variant="body2"
        noWrap={!wrap}
        sx={{ fontWeight: 500, ...(wrap && { minWidth: 0, overflowWrap: 'anywhere' }) }}
      >
        {label}
      </Typography>
    </Stack>
  );
}

export default StatusDot;
