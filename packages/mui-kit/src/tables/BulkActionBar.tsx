'use client';

import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';

export type BulkAction = {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  color?: 'inherit' | 'error' | 'primary';
  disabledReason?: string;
  loading?: boolean;
};

export type BulkActionBarLabels = {
  ariaLabel?: string;
  selectPage?: string;
  clear?: string;
  selectedSingular?: string;
  selectedPlural?: string;
  maxPrefix?: string;
};

export type BulkActionBarProps = {
  count: number;
  max: number;
  noun: { singular: string; plural: string };
  actions: BulkAction[];
  onSelectPage?: () => void;
  onClear: () => void;
  labels?: BulkActionBarLabels;
};

/** Barra de acciones en bloque mostrada cuando existen filas seleccionadas en una tabla. */
function BulkActionBar({
  count,
  max,
  noun,
  actions,
  onSelectPage,
  onClear,
  labels,
}: BulkActionBarProps) {
  if (count === 0) return null;

  const selectedWord =
    count === 1
      ? (labels?.selectedSingular ?? 'elegido')
      : (labels?.selectedPlural ?? 'elegidos');

  return (
    <Stack
      direction="row"
      spacing={1.5}
      role="region"
      aria-label={labels?.ariaLabel ?? 'Acciones sobre la selección'}
      sx={{
        px: 2.5,
        py: 1,
        alignItems: 'center',
        flexWrap: 'wrap',
        rowGap: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'action.hover',
      }}
    >
      <Typography variant="caption" sx={{ fontWeight: 700 }}>
        {count} {count === 1 ? noun.singular : noun.plural} {selectedWord}
        {count >= max ? ` (${labels?.maxPrefix ?? 'máximo'} ${max})` : ''}
      </Typography>

      {actions.map((action) => (
        <Tooltip key={action.id} title={action.disabledReason ?? ''} arrow>
          <span>
            <Button
              size="small"
              variant="outlined"
              color={action.color ?? 'inherit'}
              startIcon={action.icon}
              loading={action.loading}
              disabled={Boolean(action.disabledReason)}
              onClick={action.onClick}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              {action.label}
            </Button>
          </span>
        </Tooltip>
      ))}

      {onSelectPage && (
        <Button size="small" onClick={onSelectPage} sx={{ textTransform: 'none', fontSize: '0.75rem' }}>
          {labels?.selectPage ?? 'Elegir los de esta página'}
        </Button>
      )}
      <Button size="small" onClick={onClear} sx={{ textTransform: 'none', fontSize: '0.75rem' }}>
        {labels?.clear ?? 'Quitar selección'}
      </Button>
    </Stack>
  );
}

export default BulkActionBar;
