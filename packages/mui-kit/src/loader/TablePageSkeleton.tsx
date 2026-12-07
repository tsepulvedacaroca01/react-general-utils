import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import React from 'react';

const COLS = [44, 0, 0, 0, 0, 0, 100] as const;

function TableHeaderRow() {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: 2.5,
        py: 1.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.default',
      }}
    >
      {COLS.map((w, i) => (
        <Box
          key={i}
          sx={{ width: w || undefined, flex: w ? undefined : 1, flexShrink: w ? 0 : undefined }}
        >
          {w !== 44 && <Skeleton variant="text" width={w || '60%'} height={14} />}
        </Box>
      ))}
    </Box>
  );
}

function TableDataRow() {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: 2.5,
        py: 1.75,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box sx={{ width: 44, flexShrink: 0 }}>
        <Skeleton variant="circular" width={20} height={20} />
      </Box>
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="text" width="70%" height={16} />
        <Skeleton variant="text" width="45%" height={13} sx={{ mt: 0.3 }} />
      </Box>
      <Box sx={{ flex: 2 }}>
        <Skeleton variant="text" width="80%" height={16} />
        <Skeleton variant="text" width="55%" height={13} sx={{ mt: 0.3 }} />
      </Box>
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="text" width="65%" height={16} />
      </Box>
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="rounded" width={76} height={22} sx={{ borderRadius: 3 }} />
      </Box>
      <Box sx={{ flex: 1 }}>
        <Skeleton variant="text" width="60%" height={16} />
      </Box>
      <Box sx={{ width: 100, flexShrink: 0, display: 'flex', justifyContent: 'center', gap: 0.5 }}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} variant="circular" width={28} height={28} />
        ))}
      </Box>
    </Box>
  );
}

export type TablePageSkeletonProps = {
  rows?: number;
};

/** Esqueleto completo de página con encabezado, barra de filtros, tabla y paginación. */
function TablePageSkeleton({ rows = 8 }: TablePageSkeletonProps) {
  return (
    <Box sx={{ width: '100%', mx: 'auto' }}>
      <Stack spacing={3}>
        <Box>
          <Skeleton variant="text" width={280} height={40} />
          <Skeleton variant="text" width={180} height={18} sx={{ mt: 0.5 }} />
        </Box>

        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ px: 2.5, pt: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Skeleton variant="rounded" width={270} height={36} sx={{ borderRadius: 1 }} />
              <Skeleton variant="rounded" width={128} height={36} sx={{ borderRadius: 1 }} />
              <Skeleton variant="rounded" width={108} height={36} sx={{ borderRadius: 1 }} />
              <Skeleton variant="rounded" width={120} height={36} sx={{ borderRadius: 1 }} />
              <Box sx={{ flex: 1 }} />
              <Skeleton variant="rounded" width={96} height={32} sx={{ borderRadius: 1 }} />
            </Stack>
          </Box>

          <TableHeaderRow />
          {Array.from({ length: rows }).map((_, i) => (
            <TableDataRow key={i} />
          ))}

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 2,
              px: 2.5,
              py: 1.25,
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Skeleton variant="text" width={130} height={16} />
            <Skeleton variant="rounded" width={88} height={32} sx={{ borderRadius: 1 }} />
          </Box>
        </Paper>
      </Stack>
    </Box>
  );
}

export default TablePageSkeleton;
