import Box from '@mui/material/Box';
import type { LinearProgressProps } from '@mui/material/LinearProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React from 'react';

export type LinearProgressWithLabelProps = LinearProgressProps & {
  value: number;
  afterElement?: React.ReactElement;
  beforeElement?: React.ReactElement;
};

/** Barra de progreso lineal con porcentaje redondeado y slots opcionales superior/inferior. */
function LinearProgressWithLabel({
  afterElement,
  beforeElement,
  ...props
}: LinearProgressWithLabelProps) {
  return (
    <Stack direction="column" sx={{ justifyContent: 'center' }}>
      {beforeElement}
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Box sx={{ width: '100%', mr: 1 }}>
          <LinearProgress variant="determinate" {...props} />
        </Box>
        <Box sx={{ minWidth: 35 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {`${Math.round(props.value)}%`}
          </Typography>
        </Box>
      </Box>
      {afterElement}
    </Stack>
  );
}

export default LinearProgressWithLabel;
