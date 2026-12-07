'use client';

import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React from 'react';

import ModalDirtyContext from '../reducers/modal/ModalDirtyContext';

export type GuardedCloseLabels = {
  title?: string;
  description?: string;
  keepEditingLabel?: string;
  discardLabel?: string;
};

export type GuardedClose = {
  /** Asignar al `onClick` del botón que cierra el modal. */
  onClick: (event: React.MouseEvent<HTMLElement>) => void;
  /** Renderizar junto al botón: popover de confirmación para descartar cambios (`null` si está inactivo). */
  popover: React.ReactNode;
};

const DEFAULT_LABELS: Required<GuardedCloseLabels> = {
  title: '¿Descartar los cambios?',
  description: 'Lo que cambiaste todavía no se guardó.',
  keepEditingLabel: 'Seguir editando',
  discardLabel: 'Descartar',
};

/**
 * Comportamiento de cierre protegido para encabezado y pie de modal.
 * Si el formulario está limpio cierra de inmediato; si `ModalTemplate` marca `isDirty`,
 * muestra un popover anclado al botón antes de descartar.
 */
export function useGuardedClose(
  onClose: () => void,
  labels?: GuardedCloseLabels,
): GuardedClose {
  const isDirty = React.useContext(ModalDirtyContext);
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  const copy = { ...DEFAULT_LABELS, ...labels };

  const onClick = (event: React.MouseEvent<HTMLElement>) => {
    if (!isDirty) {
      onClose();
      return;
    }
    setAnchor(event.currentTarget);
  };

  const popover =
    anchor !== null
      ? React.createElement(
          Popover,
          {
            open: true,
            anchorEl: anchor,
            onClose: () => setAnchor(null),
            anchorOrigin: { vertical: 'bottom', horizontal: 'right' },
            transformOrigin: { vertical: 'top', horizontal: 'right' },
            slotProps: { paper: { sx: { p: 2, maxWidth: 300 } } },
          },
          React.createElement(
            Typography,
            { variant: 'subtitle2', sx: { fontWeight: 700 } },
            copy.title,
          ),
          React.createElement(
            Typography,
            { variant: 'body2', sx: { color: 'text.secondary', mt: 0.5 } },
            copy.description,
          ),
          React.createElement(
            Stack,
            { direction: 'row', spacing: 1, sx: { justifyContent: 'flex-end', mt: 2 } },
            React.createElement(
              Button,
              {
                size: 'small',
                color: 'inherit',
                onClick: () => setAnchor(null),
                sx: { color: 'text.secondary' },
              },
              copy.keepEditingLabel,
            ),
            React.createElement(
              Button,
              {
                size: 'small',
                variant: 'contained',
                color: 'warning',
                onClick: () => {
                  setAnchor(null);
                  onClose();
                },
              },
              copy.discardLabel,
            ),
          ),
        )
      : null;

  return { onClick, popover };
}

export default useGuardedClose;
