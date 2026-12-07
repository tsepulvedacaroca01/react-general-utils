import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import randomInteger from '@tsepulvedacaroca01/react-utils/math/randomInteger';
import React from 'react';

/** Esqueleto genérico de encabezado de página con ícono, título y acción derecha. */
function HeaderSkeleton() {
  const titleWidth = React.useMemo(() => randomInteger(180, 280), []);
  const subtitleWidth = React.useMemo(() => randomInteger(250, 400), []);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
      <Skeleton variant="rounded" width={48} height={48} sx={{ borderRadius: 2.5, flexShrink: 0 }} />
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="text" width={titleWidth} height={36} />
        <Skeleton variant="text" width={subtitleWidth} height={18} sx={{ mt: 0.5 }} />
      </Box>
      <Skeleton
        variant="rounded"
        width={200}
        height={36}
        sx={{ borderRadius: 2, display: { xs: 'none', sm: 'block' } }}
      />
    </Box>
  );
}

export default HeaderSkeleton;
