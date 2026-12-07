'use client';

import SearchOffIcon from '@mui/icons-material/SearchOff';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import React from 'react';

import FadeIn from '../animation/FadeIn';

export type NoRecordsProps = {
  cleanSearchTerm?: () => void;
  title?: string;
  description?: string;
  clearLabel?: string;
  clearHint?: string;
  action?: React.ReactNode;
};

/** Estado vacío estándar para tablas cuando no hay registros coincidentes. */
function NoRecords({
  cleanSearchTerm,
  title = 'Sin resultados',
  description = 'No hay registros que coincidan con los filtros aplicados.',
  clearLabel = 'Limpiar filtros',
  clearHint = ' Intenta ajustar o limpiar la búsqueda.',
  action,
}: NoRecordsProps): React.ReactElement {
  return (
    <FadeIn role="status" aria-label={title}>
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
            bgcolor: alpha(theme.palette.primary.main, 0.08),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2.5,
          })}
        >
          <SearchOffIcon sx={{ fontSize: 36, color: 'primary.main' }} />
        </Box>

        <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: 700 }} gutterBottom>
          {title}
        </Typography>

        <Typography
          variant="body2"
          sx={{ color: 'text.secondary', maxWidth: 360, lineHeight: 1.7 }}
        >
          {description}
          {cleanSearchTerm ? clearHint : ''}
        </Typography>

        {cleanSearchTerm && (
          <Button
            variant="outlined"
            size="small"
            onClick={cleanSearchTerm}
            sx={(theme) => ({
              mt: 3,
              borderRadius: `${theme.shape.borderRadius}px`,
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.08),
              },
            })}
          >
            {clearLabel}
          </Button>
        )}

        {action}
      </Box>
    </FadeIn>
  );
}

export default NoRecords;
