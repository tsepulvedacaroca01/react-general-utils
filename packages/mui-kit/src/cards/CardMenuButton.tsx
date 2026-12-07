'use client';

import MoreVertIcon from '@mui/icons-material/MoreVert';
import IconButton from '@mui/material/IconButton';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';

export type CardMenuButtonProps = {
  onOpen: (anchor: HTMLElement) => void;
  /** Nombre del elemento para el `aria-label` accesible. */
  label: string;
  /** Texto del tooltip (por defecto `'Más acciones'`). */
  tooltip?: string;
};

/** Botón de menú contextual (`⋮`) reutilizable en la esquina superior de una tarjeta. */
function CardMenuButton({ onOpen, label, tooltip = 'Más acciones' }: CardMenuButtonProps) {
  return (
    <Tooltip title={tooltip} arrow placement="top">
      <IconButton
        size="small"
        aria-label={`${tooltip} de ${label}`}
        aria-haspopup="menu"
        onClick={(event) => {
          event.stopPropagation();
          onOpen(event.currentTarget);
        }}
        sx={{
          width: 28,
          height: 28,
          color: 'text.secondary',
          '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
        }}
      >
        <MoreVertIcon sx={{ fontSize: 18 }} />
      </IconButton>
    </Tooltip>
  );
}

export default CardMenuButton;
