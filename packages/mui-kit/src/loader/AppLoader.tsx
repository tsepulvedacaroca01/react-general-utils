'use client';

import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { m } from 'framer-motion';
import React from 'react';

import useReducedMotionSafe from '../animation/useReducedMotionSafe';
import CardSkeleton from './CardSkeleton';
import FormSkeleton from './FormSkeleton';
import TablePageSkeleton from './TablePageSkeleton';
import TableSkeleton from './TableSkeleton';

export type AppLoaderVariant = 'table-page' | 'table' | 'form' | 'card';

export type AppLoaderProps = {
  /** Cuando es `true`, muestra un overlay a pantalla completa con spinner. */
  fullScreen?: boolean;
  /** Variante de esqueleto genérico cuando `fullScreen` es `false`. */
  variant?: AppLoaderVariant;
  /** Esqueleto personalizado que reemplaza a `variant`. */
  skeleton?: React.ReactNode;
  /** Atributo marcador en el DOM (por defecto `'data-app-loading'`). */
  loadingAttribute?: string;
};

function renderVariant(variant: AppLoaderVariant): React.ReactElement {
  switch (variant) {
    case 'form':
      return <FormSkeleton />;
    case 'table':
      return <TableSkeleton />;
    case 'card':
      return <CardSkeleton />;
    case 'table-page':
    default:
      return <TablePageSkeleton />;
  }
}

/** Cargador de aplicación con modo pantalla completa o esqueleto estructural configurable. */
function AppLoader({
  fullScreen = false,
  variant = 'table-page',
  skeleton,
  loadingAttribute = 'data-app-loading',
}: AppLoaderProps) {
  const reduceMotion = useReducedMotionSafe();
  const marker = { [loadingAttribute]: 'true' };

  if (fullScreen) {
    return (
      <Box
        {...marker}
        sx={{
          height: '100%',
          display: 'flex',
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          position: 'fixed',
          bgcolor: 'background.default',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 99999,
        }}
      >
        <m.div
          initial={reduceMotion ? false : { scale: 0.8, opacity: 1 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 0.5, repeat: Infinity, repeatType: 'reverse' }
          }
        >
          <CircularProgress size={60} thickness={4} />
        </m.div>
      </Box>
    );
  }

  return (
    <Box {...marker} sx={{ display: 'contents' }}>
      {skeleton ?? renderVariant(variant)}
    </Box>
  );
}

export default AppLoader;
