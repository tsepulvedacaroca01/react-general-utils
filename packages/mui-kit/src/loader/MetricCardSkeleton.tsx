import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import randomInteger from '@tsepulvedacaroca01/react-utils/math/randomInteger';
import React from 'react';

/** Esqueleto genérico para tarjetas de métricas KPI. */
function MetricCardSkeleton() {
  const labelWidth = React.useMemo(() => randomInteger(70, 120), []);
  const valueWidth = React.useMemo(() => randomInteger(40, 60), []);
  const footerWidth = React.useMemo(() => randomInteger(50, 80), []);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Skeleton variant="text" width={labelWidth} height={16} />
          <Skeleton variant="text" width={valueWidth} height={32} sx={{ mt: 0.5 }} />
        </Box>
        <Skeleton variant="rounded" width={44} height={44} sx={{ borderRadius: 2 }} />
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5 }}>
        <Skeleton variant="circular" width={16} height={16} />
        <Skeleton variant="text" width={footerWidth} height={14} />
      </Box>
    </Paper>
  );
}

export default MetricCardSkeleton;
