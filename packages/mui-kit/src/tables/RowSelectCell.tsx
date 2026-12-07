'use client';

import Checkbox from '@mui/material/Checkbox';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';

export const ROW_SELECT_CELL_PROPS = { width: 48, padding: 'checkbox' as const };

export type RowSelectCellLabels = {
  select?: string;
  formatBlocked?: (max: number) => string;
  formatAriaLabel?: (name: string) => string;
};

export type RowSelectCellProps = {
  name: string;
  isSelected: boolean;
  isBlocked: boolean;
  max: number;
  onToggle: () => void;
  labels?: RowSelectCellLabels;
};

/** Casilla de selección de fila con tope máximo de selección y tooltip explicativo. */
function RowSelectCell({ name, isSelected, isBlocked, max, onToggle, labels }: RowSelectCellProps) {
  const blockedText = labels?.formatBlocked
    ? labels.formatBlocked(max)
    : `Ya elegiste ${max}: quita alguno para elegir más`;
  const selectText = labels?.select ?? 'Elegir';
  const ariaLabel = labels?.formatAriaLabel ? labels.formatAriaLabel(name) : `${selectText} ${name}`;

  return (
    <Tooltip title={isBlocked ? blockedText : selectText} arrow>
      <span>
        <Checkbox
          size="small"
          checked={isSelected}
          disabled={isBlocked}
          onChange={onToggle}
          slotProps={{ input: { 'aria-label': ariaLabel } }}
        />
      </span>
    </Tooltip>
  );
}

export default RowSelectCell;
