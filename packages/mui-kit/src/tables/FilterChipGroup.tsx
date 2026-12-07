import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import type { SxProps, Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import React from 'react';

export type FilterChipOption<T extends string | number> = {
  value: T;
  label: string;
  color?: string;
};

export type FilterChipGroupVariant = 'segmented' | 'chips' | 'grid';

export type FilterChipGroupProps<T extends string | number> = {
  label: string;
  options: FilterChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Valor considerado «sin filtro» al volver a pulsar la opción seleccionada. */
  emptyValue: T;
  variant?: FilterChipGroupVariant;
};

const OPTION_BASE_SX: SxProps<Theme> = {
  minHeight: 40,
  px: 1.5,
  borderRadius: 2,
  fontSize: '0.875rem',
  lineHeight: 1.2,
  textAlign: 'center',
  transition: 'background-color 0.15s, border-color 0.15s, color 0.15s, box-shadow 0.15s',
};

function optionSx(variant: FilterChipGroupVariant, selected: boolean): SxProps<Theme> {
  if (variant === 'segmented') {
    return {
      ...OPTION_BASE_SX,
      flex: '1 1 0',
      minWidth: 0,
      py: 0.75,
      fontWeight: selected ? 700 : 500,
      color: selected ? 'primary.main' : 'text.secondary',
      bgcolor: selected ? 'background.paper' : 'transparent',
      boxShadow: selected ? 1 : 'none',
    };
  }

  if (variant === 'grid') {
    return {
      ...OPTION_BASE_SX,
      minHeight: 44,
      px: 0.5,
      fontWeight: selected ? 700 : 500,
      color: selected ? 'primary.main' : 'text.primary',
      border: '1.5px solid',
      borderColor: selected ? 'primary.main' : 'divider',
      bgcolor: (t) =>
        selected ? alpha(t.palette.primary.main, 0.08) : alpha(t.palette.text.primary, 0.03),
    };
  }

  return {
    ...OPTION_BASE_SX,
    minHeight: 44,
    px: 2,
    gap: 0.75,
    fontWeight: selected ? 700 : 500,
    color: selected ? 'primary.contrastText' : 'text.primary',
    border: '1px solid',
    borderColor: selected ? 'primary.main' : 'divider',
    bgcolor: (t) => (selected ? t.palette.primary.main : alpha(t.palette.text.primary, 0.03)),
  };
}

const GROUP_SX: Record<FilterChipGroupVariant, SxProps<Theme>> = {
  segmented: {
    display: 'flex',
    gap: 0.5,
    p: 0.5,
    borderRadius: 2.5,
    bgcolor: (t) => alpha(t.palette.text.primary, 0.05),
  },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 1 },
  grid: { display: 'grid', gridAutoColumns: '1fr', gridAutoFlow: 'column', gap: 1 },
};

/** Grupo de chips de selección única con variantes `chips`, `segmented` y `grid`. */
function FilterChipGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  emptyValue,
  variant = 'chips',
}: FilterChipGroupProps<T>) {
  return (
    <Box role="group" aria-label={label} sx={GROUP_SX[variant]}>
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <ButtonBase
            key={String(option.value)}
            aria-pressed={selected}
            onClick={() => onChange(selected ? emptyValue : option.value)}
            sx={optionSx(variant, selected)}
          >
            {variant === 'chips' && selected && <CheckIcon sx={{ fontSize: 16 }} />}
            {variant === 'chips' && !selected && option.color && (
              <Box
                component="span"
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  flexShrink: 0,
                  bgcolor: option.color,
                }}
              />
            )}
            {option.label}
          </ButtonBase>
        );
      })}
    </Box>
  );
}

export default FilterChipGroup;
