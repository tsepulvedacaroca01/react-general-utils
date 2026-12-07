'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React from 'react';

import { useFilterPlacement } from './filterPlacement';

export type FilterDrawerSectionProps = {
  title: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
};

/** Sección numerada automáticamente con CSS counter dentro de `FilterDrawer`. */
function FilterDrawerSection({ title, action, children }: FilterDrawerSectionProps) {
  return (
    <Box component="section" sx={{ px: 2.5, py: 1.75 }}>
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          minHeight: 32,
          mb: children ? 1.25 : 0,
        }}
      >
        <Typography
          component="h3"
          variant="overline"
          sx={{
            fontWeight: 700,
            letterSpacing: '0.08em',
            lineHeight: 1.4,
            color: 'text.secondary',
            '&::before': {
              counterIncrement: 'filter-section',
              content: 'counter(filter-section) ". "',
            },
          }}
        >
          {title}
        </Typography>
        {action}
      </Stack>
      {children}
    </Box>
  );
}

export type FilterDrawerSlotProps = {
  title: string;
  children: React.ReactNode;
};

/** Envuelve un filtro en `FilterDrawerSection` solo cuando se renderiza dentro del drawer móvil. */
export function FilterDrawerSlot({ title, children }: FilterDrawerSlotProps) {
  const placement = useFilterPlacement();
  if (placement !== 'drawer') return children;

  return <FilterDrawerSection title={title}>{children}</FilterDrawerSection>;
}

export default FilterDrawerSection;
