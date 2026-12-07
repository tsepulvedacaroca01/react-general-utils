'use client';

import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import React from 'react';

import UrlSearchField from '../inputs/UrlSearchField';

const WORD_DELAY_MS = 300;
const PHRASE_DELAY_MS = 600;

/** Calcula una pausa adaptativa de debounce: 300 ms para una palabra y 600 ms para frases. */
export function searchDelayMs(text: string): number {
  return /\s/.test(text.trim()) ? PHRASE_DELAY_MS : WORD_DELAY_MS;
}

export type TableSearchFieldProps = {
  id?: string;
  label: string;
  value: string;
  onSearch: (text: string) => void;
  maxWidth?: number;
  clearLabel?: string;
};

const SEARCH_SLOT_PROPS = {
  input: {
    startAdornment: (
      <InputAdornment position="start">
        <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
      </InputAdornment>
    ),
  },
};

/** Campo de búsqueda estándar para `TableFilterBar` con debounce adaptativo y botón de limpieza. */
function TableSearchField({
  id = 'search',
  label,
  value,
  onSearch,
  maxWidth = 280,
  clearLabel,
}: TableSearchFieldProps) {
  return (
    <Box sx={{ flex: '1 1 200px', maxWidth }}>
      <UrlSearchField
        id={id}
        label={label}
        value={value}
        onSearch={onSearch}
        size="small"
        fullWidth
        showClear
        clearLabel={clearLabel}
        getDelayMs={searchDelayMs}
        slotProps={SEARCH_SLOT_PROPS}
      />
    </Box>
  );
}

export default TableSearchField;
