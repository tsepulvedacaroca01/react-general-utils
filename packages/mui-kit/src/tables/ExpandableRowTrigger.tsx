'use client';

import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import IconButton from '@mui/material/IconButton';
import { alpha } from '@mui/material/styles';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';

export type ExpandableRowTriggerProps = {
  isExpanded: boolean;
  onToggle: () => void;
  /** Tooltip al expandir (por defecto `'Ver detalle'`). */
  tooltip?: string;
  /** Tooltip al contraer (por defecto `'Ocultar detalle'`). */
  collapseTooltip?: string;
};

/** Botón compacto con chevron animado para expandir o contraer una fila de tabla. */
function ExpandableRowTrigger({
  isExpanded,
  onToggle,
  tooltip = 'Ver detalle',
  collapseTooltip = 'Ocultar detalle',
}: ExpandableRowTriggerProps) {
  const label = isExpanded ? collapseTooltip : tooltip;

  return (
    <Tooltip title={label} placement="top">
      <IconButton
        size="small"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        aria-label={label}
        aria-expanded={isExpanded}
        sx={{
          transition:
            'transform 220ms cubic-bezier(0.4, 0, 0.2, 1), color 200ms, background-color 200ms',
          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
          color: isExpanded ? 'primary.main' : 'text.secondary',
          '&:hover': {
            bgcolor: (t) => alpha(t.palette.primary.main, 0.08),
            color: 'primary.main',
          },
        }}
      >
        <KeyboardArrowDownIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
}

export default ExpandableRowTrigger;
