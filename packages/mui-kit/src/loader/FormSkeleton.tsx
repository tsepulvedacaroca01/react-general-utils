import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import randomInteger from '@tsepulvedacaroca01/react-utils/math/randomInteger';
import React from 'react';

import CardSkeleton from './CardSkeleton';
import HeaderSkeleton from './HeaderSkeleton';

function FormSectionSkeleton() {
  const fieldCount = React.useMemo(() => randomInteger(3, 6), []);
  const headingWidth = React.useMemo(() => randomInteger(150, 250), []);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 4,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        mb: 3,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <Skeleton variant="circular" width={24} height={24} />
        <Skeleton variant="text" width={headingWidth} height={24} />
      </Box>
      <Skeleton variant="rectangular" height={1} sx={{ mb: 3, backgroundColor: 'action.hover' }} />
      <Grid container spacing={3}>
        {Array.from({ length: fieldCount }).map((_, i) => (
          <Grid key={i} size={{ xs: 12, sm: i % 3 === 2 ? 12 : 6 }}>
            <Skeleton variant="text" width={90} height={16} sx={{ mb: 0.8 }} />
            <Skeleton variant="rounded" height={40} sx={{ borderRadius: 1 }} />
          </Grid>
        ))}
      </Grid>
    </Paper>
  );
}

function StatusCardSkeleton() {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        mb: 3,
      }}
    >
      {Array.from({ length: 3 }).map((_, i) => (
        <Box
          key={i}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            py: 1.5,
            borderBottom: i < 2 ? '1px solid' : 'none',
            borderColor: 'divider',
          }}
        >
          <Skeleton variant="text" width={100} height={16} />
          <Skeleton variant="rounded" width={80} height={24} sx={{ borderRadius: 3 }} />
        </Box>
      ))}
    </Paper>
  );
}

/** Esqueleto genérico de página de formulario con columna principal y barra lateral. */
function FormSkeleton() {
  return (
    <Box sx={{ width: '100%', mx: 'auto' }}>
      <HeaderSkeleton />
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <FormSectionSkeleton />
          <FormSectionSkeleton />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <CardSkeleton />
          <StatusCardSkeleton />
        </Grid>
      </Grid>
    </Box>
  );
}

export default FormSkeleton;
