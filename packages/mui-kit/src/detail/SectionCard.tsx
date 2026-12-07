import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import { alpha, keyframes } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import React from 'react';

const highlightFade = keyframes`
  0% { opacity: 0; }
  12% { opacity: 1; }
  70% { opacity: 1; }
  100% { opacity: 0; }
`;

export type SectionCardProps = {
  title: string;
  /** Control opcional a la derecha del encabezado (botón, enlace, badge). */
  action?: React.ReactNode;
  children: React.ReactNode;
  /** Convierte la tarjeta en ancla (`#id`) y región nombrada para lectores de pantalla. */
  id?: string;
  /** Referencia para medir o enfocar la tarjeta (p. ej. con `useSectionFocus`). */
  ref?: React.Ref<HTMLDivElement>;
  /** Permite recibir foco programático sin añadir una parada de tabulación. */
  focusable?: boolean;
  /** Muestra un resaltado temporal sobre la tarjeta para indicar dónde aterrizó el usuario. */
  highlighted?: boolean;
};

/** Tarjeta de sección con encabezado, borde semántico y resaltado accesible opcional. */
function SectionCard({
  title,
  action,
  children,
  id,
  ref,
  focusable = false,
  highlighted = false,
}: SectionCardProps) {
  const titleId = id ? `${id}-title` : undefined;

  return (
    <Paper
      ref={ref}
      id={id}
      role={id ? 'region' : undefined}
      aria-labelledby={titleId}
      tabIndex={focusable ? -1 : undefined}
      data-section-highlighted={highlighted ? 'true' : undefined}
      elevation={0}
      sx={(theme) => ({
        position: 'relative',
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
        ...(highlighted && {
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            border: '2px solid',
            borderColor: 'primary.main',
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
            pointerEvents: 'none',
            animation: `${highlightFade} 2.4s ease-out forwards`,
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          },
        }),
      })}
    >
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.default',
        }}
      >
        {action ? (
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', justifyContent: 'space-between', minHeight: 32 }}
          >
            <Typography id={titleId} variant="subtitle2" sx={{ color: 'text.primary', fontWeight: 700 }}>
              {title}
            </Typography>
            {action}
          </Stack>
        ) : (
          <Typography id={titleId} variant="subtitle2" sx={{ color: 'text.primary', fontWeight: 700 }}>
            {title}
          </Typography>
        )}
      </Box>
      <Box sx={{ px: 2.5, py: 1 }}>{children}</Box>
    </Paper>
  );
}

export default SectionCard;
