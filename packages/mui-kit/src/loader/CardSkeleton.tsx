import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import randomInteger from '@tsepulvedacaroca01/react-utils/math/randomInteger';
import React from 'react';

/** Esqueleto genérico de tarjeta de perfil o resumen. */
function CardSkeleton() {
  const titleWidth = React.useMemo(() => randomInteger(100, 160), []);
  const subtitleWidth = React.useMemo(() => randomInteger(60, 100), []);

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
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          py: 2,
        }}
      >
        <Skeleton variant="circular" width={100} height={100} />
        <Skeleton variant="text" width={titleWidth} height={20} />
        <Skeleton variant="text" width={subtitleWidth} height={14} />
        <Skeleton
          variant="rounded"
          width="100%"
          height={36}
          sx={{ borderRadius: 2, mt: 1 }}
        />
      </Box>
    </Paper>
  );
}

export default CardSkeleton;
