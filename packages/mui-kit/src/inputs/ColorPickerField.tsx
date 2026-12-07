'use client';

import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import React from 'react';

import Tooltip from '../tooltips/Tooltip';

export type ColorSwatch = {
  hex: string;
  label: string;
};

export const DEFAULT_COLOR_PALETTE: readonly ColorSwatch[] = [
  { hex: '#0284c7', label: 'Celeste' },
  { hex: '#15803d', label: 'Verde' },
  { hex: '#1d4ed8', label: 'Azul' },
  { hex: '#4338ca', label: 'Índigo' },
  { hex: '#6d28d9', label: 'Morado' },
  { hex: '#9333ea', label: 'Púrpura' },
  { hex: '#b91c1c', label: 'Rojo oscuro' },
  { hex: '#dc2626', label: 'Rojo' },
  { hex: '#c2410c', label: 'Naranja oscuro' },
  { hex: '#ea580c', label: 'Naranja' },
  { hex: '#d97706', label: 'Ámbar' },
  { hex: '#334155', label: 'Gris azulado' },
];

export type ColorPickerFieldProps = {
  value: string;
  onChange: (hex: string) => void;
  palette?: readonly ColorSwatch[];
  label?: string;
  customColorLabel?: string;
  fallbackColor?: string;
};

/** Selector de color por paleta predefinida más entrada nativa `<input type="color">`. */
function ColorPickerField({
  value,
  onChange,
  palette = DEFAULT_COLOR_PALETTE,
  label = 'Color identificador',
  customColorLabel = 'Color personalizado',
  fallbackColor = '#0284c7',
}: ColorPickerFieldProps) {
  const handleColorSelect = React.useCallback((hex: string) => onChange(hex), [onChange]);
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallbackColor;

  return (
    <Box>
      <Typography
        variant="caption"
        sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 1.25 }}
      >
        {label}
      </Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
        {palette.map(({ hex, label: swatchLabel }) => (
          <Tooltip key={hex} title={swatchLabel} arrow placement="top">
            <Box
              component="button"
              type="button"
              aria-label={`Color ${swatchLabel}`}
              onClick={() => handleColorSelect(hex)}
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: hex,
                border: 'none',
                outline: value === hex ? `3px solid ${hex}` : '2px solid transparent',
                outlineOffset: '2px',
                cursor: 'pointer',
                p: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'transform 0.15s, outline 0.1s',
                '&:hover': { transform: 'scale(1.2)' },
              }}
            >
              {value === hex && <CheckIcon sx={{ fontSize: 14, color: '#fff' }} />}
            </Box>
          </Tooltip>
        ))}

        <Tooltip title={customColorLabel} arrow placement="top">
          <Box
            component="label"
            sx={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              border: '2px dashed',
              borderColor: 'divider',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              position: 'relative',
              overflow: 'hidden',
              flexShrink: 0,
              transition: 'border-color 0.15s',
              '&:hover': { borderColor: 'primary.main' },
            }}
          >
            <Box
              component="input"
              type="color"
              value={safeHex}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                handleColorSelect(e.target.value);
              }}
              sx={{
                opacity: 0,
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                cursor: 'pointer',
                border: 'none',
              }}
            />
            <Typography
              variant="caption"
              sx={{ fontSize: 11, color: 'text.secondary', pointerEvents: 'none' }}
            >
              +
            </Typography>
          </Box>
        </Tooltip>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          sx={{
            width: 18,
            height: 18,
            borderRadius: '50%',
            bgcolor: value || fallbackColor,
            border: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
          }}
        />
        <Typography
          variant="caption"
          sx={{ fontFamily: 'monospace', color: 'text.secondary', fontSize: 11 }}
        >
          {value || fallbackColor}
        </Typography>
      </Box>
    </Box>
  );
}

export default ColorPickerField;
