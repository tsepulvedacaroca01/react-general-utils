import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import type { SxProps, Theme } from '@mui/material/styles';
import React from 'react';

const NO_SX: SxProps<Theme> = {};

export type LoadingProps = {
  isLoading: boolean;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
  loadingElement?: React.ReactNode;
};

/** Superpone un indicador de carga difuminando suavemente el contenido subyacente. */
export default function Loading({
  isLoading,
  children,
  sx = NO_SX,
  loadingElement = <CircularProgress />,
}: LoadingProps): React.ReactElement {
  const sxStyle = React.useMemo<SxProps<Theme>>(
    () =>
      isLoading
        ? [
            ...(Array.isArray(sx) ? sx : [sx]),
            {
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              filter: 'blur(1px)',
              pointerEvents: 'none',
              userSelect: 'none',
            },
          ]
        : sx,
    [isLoading, sx],
  );

  return (
    <Box sx={sxStyle} data-testid="normal-loading">
      {children}
      {isLoading && (
        <Box
          sx={{
            position: 'absolute',
            alignItems: 'center',
            display: 'flex',
            justifyContent: 'center',
            zIndex: 10,
          }}
        >
          {loadingElement}
        </Box>
      )}
    </Box>
  );
}
