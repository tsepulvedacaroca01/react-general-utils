import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import React from 'react';

function TableRowSkeleton({ isHeader = false, cols = 6 }: { isHeader?: boolean; cols?: number }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: 2.5,
        py: isHeader ? 1.8 : 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
        backgroundColor: isHeader ? 'background.default' : 'transparent',
      }}
    >
      {!isHeader && <Skeleton variant="circular" width={40} height={40} sx={{ flexShrink: 0 }} />}
      {Array.from({ length: cols }).map((_, i) => (
        <Box key={i} sx={{ flex: i === 0 ? 2 : 1 }}>
          <Skeleton
            variant="text"
            width={isHeader ? '65%' : `${55 + ((i * 11) % 35)}%`}
            height={isHeader ? 14 : 18}
          />
          {!isHeader && i < 2 && <Skeleton variant="text" width="45%" height={14} sx={{ mt: 0.3 }} />}
        </Box>
      ))}
      {!isHeader && (
        <Skeleton variant="rounded" width={32} height={32} sx={{ borderRadius: 1.5, flexShrink: 0 }} />
      )}
    </Box>
  );
}

export type TableSkeletonProps = {
  rows?: number;
  columns?: number;
};

/** Esqueleto genérico de tabla dentro de un `Paper`. */
function TableSkeleton({ rows = 6, columns = 6 }: TableSkeletonProps) {
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
      }}
    >
      <TableRowSkeleton isHeader cols={columns} />
      {Array.from({ length: rows }).map((_, i) => (
        <TableRowSkeleton key={i} cols={columns} />
      ))}
    </Paper>
  );
}

export default TableSkeleton;
