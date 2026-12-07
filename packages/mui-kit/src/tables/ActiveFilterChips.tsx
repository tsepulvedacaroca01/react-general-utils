import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import React from 'react';

export type ActiveFilterChip = {
  key: string;
  /** Etiqueta legible para el usuario (p. ej. «Región: Metropolitana»). */
  label: string;
  onDelete: () => void;
};

export type ActiveFilterChipsLabels = {
  ariaLabel?: string;
  prefix?: string;
  clearAll?: string;
};

export type ActiveFilterChipsProps = {
  chips: ActiveFilterChip[];
  onClearAll?: () => void;
  labels?: ActiveFilterChipsLabels;
};

/** Franja de chips removibles con los filtros actualmente activos en una tabla. */
function ActiveFilterChips({ chips, onClearAll, labels }: ActiveFilterChipsProps) {
  if (chips.length === 0) return null;

  return (
    <Box
      role="group"
      aria-label={labels?.ariaLabel ?? 'Filtros activos'}
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 1,
        px: 2.5,
        py: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
        {labels?.prefix ?? 'Filtros activos:'}
      </Typography>
      {chips.map((chip) => (
        <Chip
          key={chip.key}
          size="small"
          variant="outlined"
          label={chip.label}
          onDelete={chip.onDelete}
          sx={{ maxWidth: 280 }}
        />
      ))}
      {onClearAll && (
        <Button size="small" onClick={onClearAll} sx={{ textTransform: 'none', fontWeight: 600 }}>
          {labels?.clearAll ?? 'Limpiar todo'}
        </Button>
      )}
    </Box>
  );
}

export default ActiveFilterChips;
