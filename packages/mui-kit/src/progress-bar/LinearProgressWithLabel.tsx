import Box from '@mui/material/Box';
import type { LinearProgressProps } from '@mui/material/LinearProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React from 'react';

export type LinearProgressWithLabelProps = Omit<LinearProgressProps, 'value'> & {
  /** Porcentaje `0..100` en modo determinado, o `null`/`undefined` en modo indeterminado. */
  value?: number | null;
  afterElement?: React.ReactElement;
  beforeElement?: React.ReactElement;
};

/** Barra de progreso lineal (determinada o indeterminada) con porcentaje y slots opcionales. */
function LinearProgressWithLabel({
  afterElement,
  beforeElement,
  value,
  variant,
  ...props
}: LinearProgressWithLabelProps) {
  const isDeterminate =
    typeof value === 'number' && Number.isFinite(value) && variant !== 'indeterminate';

  return (
    <Stack direction="column" sx={{ justifyContent: 'center' }}>
      {beforeElement}
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Box sx={{ width: '100%', mr: isDeterminate ? 1 : 0 }}>
          <LinearProgress
            variant={isDeterminate ? 'determinate' : 'indeterminate'}
            value={isDeterminate ? value : undefined}
            {...props}
          />
        </Box>
        {isDeterminate && (
          <Box sx={{ minWidth: 35 }}>
            <Typography
              variant="body2"
              sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
            >
              {`${Math.round(value)}%`}
            </Typography>
          </Box>
        )}
      </Box>
      {afterElement}
    </Stack>
  );
}

export default LinearProgressWithLabel;
