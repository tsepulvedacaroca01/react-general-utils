'use client';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import Fade from '@mui/material/Fade';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import React from 'react';

import useDismissible from '../hooks/useDismissible';
import useHydrated from '../hooks/useHydrated';

export type ContextNoteProps = {
  /** Clave de `localStorage` para recordar que la nota fue leída. */
  storageKey: string;
  /** Título visible de la nota y del enlace para volver a abrirla. */
  title: string;
  /** `inset` dentro de un `Paper` o `card` como tarjeta independiente. */
  variant?: 'inset' | 'card';
  /** Texto del botón para descartar (por defecto `'Entendido'`). */
  dismissLabel?: string;
  children: React.ReactNode;
};

/**
 * Nota contextual descartable con persistencia por navegador y transición accesible.
 * Al descartarse se colapsa a un enlace compacto con el mismo título para poder reabrirla.
 */
function ContextNote({
  storageKey,
  title,
  variant = 'inset',
  dismissLabel = 'Entendido',
  children,
}: ContextNoteProps) {
  const [isDismissed, dismiss, restore] = useDismissible(storageKey);
  const isHydrated = useHydrated();
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });
  const [hasInteracted, setHasInteracted] = React.useState(false);
  const noteId = React.useId();
  const isCard = variant === 'card';
  const timeout = hasInteracted && !prefersReducedMotion ? { enter: 260, exit: 180 } : 0;

  function handleDismiss() {
    setHasInteracted(true);
    dismiss();
  }

  function handleRestore() {
    setHasInteracted(true);
    restore();
  }

  return (
    <Box>
      <Collapse in={isHydrated && !isDismissed} timeout={timeout}>
        <Fade in={isHydrated && !isDismissed} timeout={timeout}>
          <Stack
            id={noteId}
            role="note"
            aria-label={title}
            direction="row"
            spacing={1.5}
            sx={{
              px: 2.5,
              py: 1.5,
              alignItems: 'flex-start',
              bgcolor: (t) => alpha(t.palette.info.main, 0.06),
              borderLeft: '4px solid',
              borderLeftColor: 'info.main',
              ...(isCard
                ? {
                    borderTop: '1px solid',
                    borderRight: '1px solid',
                    borderBottom: '1px solid',
                    borderColor: (t) => alpha(t.palette.info.main, 0.25),
                    borderRadius: 3,
                  }
                : { borderBottom: '1px solid', borderBottomColor: 'divider' }),
            }}
          >
            <InfoOutlinedIcon sx={{ fontSize: 18, color: 'info.main', mt: 0.25 }} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle2" component="h2" sx={{ fontWeight: 700 }}>
                {title}
              </Typography>
              <Typography component="div" variant="body2" sx={{ color: 'text.secondary' }}>
                {children}
              </Typography>
            </Box>
            <Button
              size="small"
              onClick={handleDismiss}
              sx={{ textTransform: 'none', flexShrink: 0, fontWeight: 600 }}
            >
              {dismissLabel}
            </Button>
          </Stack>
        </Fade>
      </Collapse>
      <Collapse in={isHydrated && isDismissed} timeout={timeout}>
        <Fade in={isHydrated && isDismissed} timeout={timeout}>
          <Box
            sx={{
              px: isCard ? 0 : 2.5,
              py: 0.25,
              ...(!isCard && { borderBottom: '1px solid', borderColor: 'divider' }),
            }}
          >
            <Button
              size="small"
              aria-expanded={false}
              aria-controls={noteId}
              startIcon={<InfoOutlinedIcon sx={{ fontSize: 15 }} />}
              onClick={handleRestore}
              sx={{
                textTransform: 'none',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'text.secondary',
                '&:hover': { color: 'info.main', bgcolor: 'transparent' },
              }}
            >
              {title}
            </Button>
          </Box>
        </Fade>
      </Collapse>
    </Box>
  );
}

export default ContextNote;
