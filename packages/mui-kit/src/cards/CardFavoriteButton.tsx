'use client';

import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import IconButton from '@mui/material/IconButton';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';

export type CardFavoriteButtonLabels = {
  add?: string;
  remove?: string;
};

export type CardFavoriteButtonProps = {
  isFavorite: boolean;
  onToggle: () => void;
  /** Nombre del elemento para el `aria-label` accesible. */
  label: string;
  labels?: CardFavoriteButtonLabels;
};

/** Botón compacto de estrella para marcar o desmarcar una tarjeta como favorita. */
function CardFavoriteButton({ isFavorite, onToggle, label, labels }: CardFavoriteButtonProps) {
  const action = isFavorite
    ? (labels?.remove ?? 'Quitar de favoritos')
    : (labels?.add ?? 'Marcar como favorita');

  return (
    <Tooltip title={action} arrow placement="top">
      <IconButton
        size="small"
        aria-label={`${action}: ${label}`}
        aria-pressed={isFavorite}
        onClick={(event) => {
          event.stopPropagation();
          onToggle();
        }}
        sx={{
          width: 28,
          height: 28,
          color: isFavorite ? 'warning.main' : 'text.secondary',
          '&:hover': { color: 'warning.main' },
        }}
      >
        {isFavorite ? <StarIcon sx={{ fontSize: 18 }} /> : <StarBorderIcon sx={{ fontSize: 18 }} />}
      </IconButton>
    </Tooltip>
  );
}

export default CardFavoriteButton;
