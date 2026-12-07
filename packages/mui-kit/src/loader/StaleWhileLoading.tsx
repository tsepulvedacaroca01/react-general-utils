'use client';

import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import type React from 'react';

import useDelayedFlag from '../hooks/useDelayedFlag';

export type StaleWhileLoadingProps = {
  /** Hay una solicitud en curso (`isFetching`). */
  isFetching: boolean;
  /** Ya existen datos previos en pantalla (`Boolean(data)`). */
  hasData: boolean;
  /** Altura reservada en píxeles para el skeleton inicial. */
  skeletonHeight?: number;
  /** Demora en ms antes de dibujar skeleton o atenuar datos previos. */
  delayMs?: number;
  /** Etiqueta accesible del skeleton inicial. */
  loadingLabel?: string;
  children: React.ReactNode;
};

/**
 * Evita parpadeos al recargar bloques: mantiene los datos previos atenuándolos solo tras `delayMs`,
 * o dibuja un skeleton diferido si aún no hay datos disponibles.
 */
function StaleWhileLoading({
  isFetching,
  hasData,
  skeletonHeight = 88,
  delayMs,
  loadingLabel = 'Calculando…',
  children,
}: StaleWhileLoadingProps) {
  const showSkeleton = useDelayedFlag(isFetching && !hasData, delayMs);
  const isStale = useDelayedFlag(isFetching && hasData, delayMs);

  if (!hasData) {
    return showSkeleton ? (
      <Skeleton
        variant="rounded"
        height={skeletonHeight}
        aria-label={loadingLabel}
        data-testid="stale-skeleton"
      />
    ) : null;
  }

  return (
    <Box
      aria-busy={isFetching}
      data-stale={isStale ? 'true' : undefined}
      sx={{
        opacity: isStale ? 0.55 : 1,
        transition: 'opacity 0.15s ease-out',
        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
      }}
    >
      {children}
    </Box>
  );
}

export default StaleWhileLoading;
