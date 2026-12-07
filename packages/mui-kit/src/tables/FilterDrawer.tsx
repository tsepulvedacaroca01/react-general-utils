'use client';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Drawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import formatNumber from '@tsepulvedacaroca01/react-utils/number/formatNumber';
import React from 'react';

export type FilterDrawerLabels = {
  reset?: string;
  updating?: string;
  viewResults?: string;
  formatResults?: (count: number) => string;
  formatApplied?: (count: number) => string;
};

export type FilterDrawerProps = {
  open: boolean;
  onClose: () => void;
  /** Encabezado del drawer (p. ej. «Filtrar registros»). */
  title: string;
  subtitle?: string;
  activeCount: number;
  onReset?: () => void;
  resultsCount?: number;
  isCountingResults?: boolean;
  labels?: FilterDrawerLabels;
  children: React.ReactNode;
};

export function formatFilterDrawerResults(
  resultsCount: number | undefined,
  isCounting: boolean,
  labels?: FilterDrawerLabels,
): string {
  if (isCounting) return labels?.updating ?? 'Actualizando resultados…';
  if (resultsCount === undefined) return labels?.viewResults ?? 'Ver resultados';
  if (labels?.formatResults) return labels.formatResults(resultsCount);

  return `Ver ${formatNumber(resultsCount)} resultado${resultsCount === 1 ? '' : 's'}`;
}

/** Hoja inferior de filtros móviles usada por `TableFilterBar` con aplicación instantánea. */
function FilterDrawer({
  open,
  onClose,
  title,
  subtitle = 'Cada cambio se aplica al instante',
  activeCount,
  onReset,
  resultsCount,
  isCountingResults = false,
  labels,
  children,
}: FilterDrawerProps) {
  const titleId = React.useId();
  const appliedLabel = labels?.formatApplied
    ? labels.formatApplied(activeCount)
    : `${activeCount} aplicado${activeCount === 1 ? '' : 's'}`;

  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          role: 'dialog',
          'aria-modal': true,
          'aria-labelledby': titleId,
          sx: {
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            maxHeight: '92dvh',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'background.paper',
            backgroundImage: 'none',
          },
        },
      }}
    >
      <Box
        aria-hidden
        sx={{
          width: 36,
          height: 4,
          borderRadius: 2,
          bgcolor: 'divider',
          mx: 'auto',
          mt: 1.25,
          flexShrink: 0,
        }}
      />

      <Stack
        direction="row"
        sx={{
          alignItems: 'flex-start',
          gap: 1.5,
          px: 2.5,
          pt: 1.5,
          pb: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          flexShrink: 0,
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography id={titleId} component="h2" variant="h6" sx={{ fontWeight: 700, lineHeight: 1.25 }}>
              {title}
            </Typography>
            {activeCount > 0 && (
              <Chip
                size="small"
                label={appliedLabel}
                sx={{
                  fontWeight: 700,
                  color: 'primary.main',
                  bgcolor: (t) => alpha(t.palette.primary.main, 0.1),
                }}
              />
            )}
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            {subtitle}
          </Typography>
        </Box>
        {onReset && (
          <Button
            size="small"
            color="error"
            onClick={onReset}
            sx={{ textTransform: 'none', fontWeight: 700, flexShrink: 0, mt: -0.25 }}
          >
            {labels?.reset ?? 'Restablecer'}
          </Button>
        )}
      </Stack>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          py: 1,
          counterReset: 'filter-section',
          '& .MuiToggleButton-root': {
            width: '100%',
            minHeight: 44,
            justifyContent: 'flex-start',
            px: 1.5,
            borderRadius: 2.5,
            fontSize: '0.875rem',
          },
        }}
      >
        {children}
      </Box>

      <Box
        sx={{
          px: 2,
          pt: 1.5,
          pb: 'calc(16px + env(safe-area-inset-bottom))',
          borderTop: '1px solid',
          borderColor: 'divider',
          flexShrink: 0,
        }}
      >
        <Button
          fullWidth
          size="large"
          variant="contained"
          disableElevation
          onClick={onClose}
          aria-live="polite"
          endIcon={
            isCountingResults ? <CircularProgress size={18} color="inherit" /> : <ArrowForwardIcon />
          }
          sx={{
            py: 1.5,
            borderRadius: 3,
            textTransform: 'none',
            fontWeight: 700,
            fontSize: '1rem',
            backgroundImage: (t) =>
              `linear-gradient(90deg, ${t.palette.primary.main}, ${t.palette.primary.light})`,
            '&:hover': { boxShadow: 3 },
          }}
        >
          {formatFilterDrawerResults(resultsCount, isCountingResults, labels)}
        </Button>
      </Box>
    </Drawer>
  );
}

export default FilterDrawer;
