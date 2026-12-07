'use client';

import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import React from 'react';

import FadeIn from '../animation/FadeIn';

export type TableErrorStateProps = {
  /** Reintenta la carga fallida (normalmente `refetch`). */
  onRetry?: () => void;
  title?: string;
  description?: string;
  retryLabel?: string;
};

/** Estado de error con el mismo alto visual que `NoRecords` para tablas cuya consulta falló. */
function TableErrorState({
  onRetry,
  title = 'No se pudo cargar la lista',
  description = 'Ocurrió un problema al obtener los datos. Revisa tu conexión e inténtalo de nuevo.',
  retryLabel = 'Reintentar',
}: TableErrorStateProps): React.ReactElement {
  return (
    <FadeIn role="alert">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
          px: 3,
          textAlign: 'center',
        }}
      >
        <Box
          sx={(theme) => ({
            width: 72,
            height: 72,
            borderRadius: '50%',
            bgcolor: alpha(theme.palette.error.main, 0.08),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2.5,
          })}
        >
          <ErrorOutlineIcon sx={{ fontSize: 36, color: 'error.main' }} />
        </Box>

        <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 700 }} gutterBottom>
          {title}
        </Typography>

        <Typography
          variant="body2"
          sx={{ color: 'text.secondary', maxWidth: 360, lineHeight: 1.7 }}
        >
          {description}
        </Typography>

        {onRetry && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshIcon />}
            onClick={onRetry}
            sx={{ mt: 3, textTransform: 'none', fontWeight: 600 }}
          >
            {retryLabel}
          </Button>
        )}
      </Box>
    </FadeIn>
  );
}

export default TableErrorState;
