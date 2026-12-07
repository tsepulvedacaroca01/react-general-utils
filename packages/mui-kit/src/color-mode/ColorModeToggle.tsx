'use client';

import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import IconButton from '@mui/material/IconButton';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';
import { useColorMode } from './ColorModeContext';

export type ColorModeToggleLabels = {
  toLight?: string;
  toDark?: string;
};

export type ColorModeToggleProps = {
  labels?: ColorModeToggleLabels;
  testId?: string;
};

/** Botón compacto de barra superior para alternar entre modo claro y modo oscuro. */
function ColorModeToggle({
  labels,
  testId = 'color-mode-toggle',
}: ColorModeToggleProps = {}) {
  const { mode, setPreference } = useColorMode();
  const isDark = mode === 'dark';
  const label = isDark
    ? (labels?.toLight ?? 'Cambiar a modo claro')
    : (labels?.toDark ?? 'Cambiar a modo oscuro');
  const Icon = isDark ? LightModeOutlinedIcon : DarkModeOutlinedIcon;

  return (
    <Tooltip title={label}>
      <IconButton
        aria-label={label}
        data-testid={testId}
        onClick={() => setPreference(isDark ? 'light' : 'dark')}
        sx={{ color: 'text.secondary', '&:hover': { backgroundColor: 'action.hover' } }}
      >
        <Icon sx={{ fontSize: 22 }} />
      </IconButton>
    </Tooltip>
  );
}

export default ColorModeToggle;
